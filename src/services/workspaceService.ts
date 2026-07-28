/**
 * WorkspaceService
 *
 * Orchestrates the full Bolt.new-style workflow:
 *   1. Send generated files to buildServer.cjs
 *   2. buildServer writes to disk, runs npm install + npm run build
 *   3. If build fails → collect compiler errors → repair → retry (up to 3x)
 *   4. If build succeeds → buildServer starts vite dev server
 *   5. Preview iframe loads http://localhost:<port> (real Vite, NOT blob URLs)
 *   6. File edits → PATCH /workspace/:id/file → Vite hot-reload
 *   7. Stop workspace → DELETE /workspace/:id (kills process + removes temp dir)
 *
 * NO Blob URLs. NO manual TS transpilation. NO raw JSX in browser.
 */

import type { GeneratedFile, BuildLog, ConsoleMessage, BuildProgress } from '../types';
import { generateId } from '../lib/utils';
import { buildAndPreview, patchWorkspaceFile, stopWorkspace, checkBuildServer } from './generation/previewEngine';
import type { CompilerError } from './generation/previewEngine';
import { computeEditDiff } from './generation/editEngine';

export type WorkspaceListener = {
  onProgress?: (progress: BuildProgress) => void;
  onLog?: (log: BuildLog) => void;
  onConsole?: (message: ConsoleMessage) => void;
  onError?: (error: string) => void;
  onReady?: (url: string) => void;
};

type WStage = BuildProgress['stage'];

class WorkspaceService {
  private listeners = new Map<string, WorkspaceListener>();
  private fileCache = new Map<string, Map<string, GeneratedFile>>(); // projectId → path → file
  private previewUrls = new Map<string, string>(); // projectId → url
  private buildPassed = new Map<string, boolean>(); // projectId → boolean

  // ── Start workspace ──────────────────────────────────────────────────────

  async startWorkspace(
    projectId: string,
    inputFiles: GeneratedFile[],
    listeners: WorkspaceListener
  ): Promise<void> {
    this.listeners.set(projectId, listeners);

    // Cache files
    const fileMap = new Map<string, GeneratedFile>();
    for (const f of inputFiles) fileMap.set(f.path, f);
    this.fileCache.set(projectId, fileMap);

    this.buildPassed.set(projectId, false);
    this.previewUrls.delete(projectId);

    this.progress(projectId, 'analyzing', 5, 'Checking build server...');
    this.log(projectId, 'info', `Preparing ${inputFiles.length} files for build`);

    // Check if build server is available
    const serverUp = await checkBuildServer();
    if (!serverUp) {
      const msg = 'Build server is not running. Please start it: node buildServer.cjs';
      this.log(projectId, 'error', msg);
      this.progress(projectId, 'error', 0, msg);
      listeners.onError?.(msg + '\n\nRun: node buildServer.cjs in a terminal to enable real preview.');
      return;
    }

    this.log(projectId, 'success', 'Build server connected');

    // Run build pipeline
    const result = await buildAndPreview(projectId, inputFiles, (event) => {
      const stage = this.mapStage(event.stage);
      this.progress(projectId, stage, event.progress, event.message);

      // Forward logs
      for (const logEntry of event.logs.slice(-(event.logs.length))) {
        // Only forward new ones (avoid duplicates on multiple events)
      }

      // Forward compiler errors
      if (event.errors && event.errors.length > 0) {
        for (const e of event.errors) {
          this.log(projectId, 'error', this.formatError(e));
        }
      }
    });

    // Forward all build logs
    for (const entry of result.logs) {
      this.log(projectId, entry.level as BuildLog['type'], entry.message);
    }

    if (!result.success || !result.previewUrl) {
      this.buildPassed.set(projectId, false);

      // Format and report all compiler errors
      const errorMessages = result.errors.map(e => this.formatError(e));
      const summary = errorMessages.length > 0
        ? `Build failed — ${result.errors.length} error(s):\n${errorMessages.slice(0, 5).join('\n')}`
        : 'Build failed — unknown error';

      this.progress(projectId, 'error', 100, summary);
      listeners.onError?.(summary);
      return;
    }

    // Build succeeded
    this.buildPassed.set(projectId, true);
    this.previewUrls.set(projectId, result.previewUrl);

    this.progress(projectId, 'ready', 100, 'Preview ready ✅');
    this.log(projectId, 'success', `Preview: ${result.previewUrl}`);
    this.console(projectId, 'info', `Vite dev server ready`, 'vite');
    this.console(projectId, 'log', `Local: ${result.previewUrl}`, 'preview');

    listeners.onReady?.(result.previewUrl);
  }

  // ── Edit a file (triggers Vite hot-reload) ────────────────────────────────

  async editFile(projectId: string, filePath: string, newContent: string): Promise<void> {
    // Update local cache
    const fileMap = this.fileCache.get(projectId);
    if (fileMap) {
      const existing = fileMap.get(filePath);
      if (existing) {
        fileMap.set(filePath, { ...existing, content: newContent, size: newContent.length });
      }
    }

    this.log(projectId, 'info', `File updated: ${filePath}`);
    this.progress(projectId, 'building', 50, `Saving ${filePath.split('/').pop()}...`);

    const result = await patchWorkspaceFile(projectId, filePath, newContent);

    if (!result.success) {
      this.log(projectId, 'error', `Failed to save: ${result.error ?? 'unknown error'}`);
      this.progress(projectId, 'error', 0, `Save failed: ${result.error}`);
      this.listeners.get(projectId)?.onError?.(result.error ?? 'Save failed');
      return;
    }

    if (result.hotReload) {
      this.progress(projectId, 'ready', 100, 'Hot reload triggered ✅');
      this.log(projectId, 'success', 'Vite hot reload applied');
    } else {
      this.progress(projectId, 'ready', 100, 'File saved');
    }

    // Preview URL unchanged — Vite hot-reloads in place
    const url = this.previewUrls.get(projectId);
    if (url) {
      this.listeners.get(projectId)?.onReady?.(url);
    }
  }

  // ── Incremental AI edit (Bolt.new-style) ─────────────────────────────────
  //
  // 1. Compute which files need to change (never touches config files)
  // 2. PATCH each changed file on the build server (Vite hot-reload)
  // 3. If package.json changed → full rebuild (npm install + build)
  // 4. Returns the updated file list + diff summary

  async applyIncrementalEdit(
    projectId: string,
    editPrompt: string,
    onProgress?: (pct: number, msg: string) => void
  ): Promise<{ success: boolean; updatedFiles: GeneratedFile[]; description: string; requiresRebuild: boolean }> {
    const fileMap = this.fileCache.get(projectId);
    if (!fileMap) {
      return { success: false, updatedFiles: [], description: 'Workspace not found', requiresRebuild: false };
    }

    const existingFiles = Array.from(fileMap.values());

    onProgress?.(10, 'Analyzing edit request…');
    this.log(projectId, 'info', `AI Edit: "${editPrompt}"`);

    // Compute incremental diff
    const diff = computeEditDiff(existingFiles, editPrompt);
    this.log(projectId, 'info', `Edit plan: ${diff.description}`);
    this.log(projectId, 'info', `Files to modify: ${diff.modifiedFiles.map(f => f.name).join(', ') || 'none'}`);
    if (diff.newFiles.length > 0) this.log(projectId, 'info', `New files: ${diff.newFiles.map(f => f.name).join(', ')}`);
    if (diff.deletedFiles.length > 0) this.log(projectId, 'info', `Deleted files: ${diff.deletedFiles.join(', ')}`);

    onProgress?.(30, `Applying changes to ${diff.modifiedFiles.length + diff.newFiles.length} file(s)…`);

    // If nothing actually changed, report failure immediately — never fake success
    if (!diff.filesActuallyChanged) {
      this.log(projectId, 'warning', `No files could be modified for: "${editPrompt}"`);
      this.log(projectId, 'info', diff.description);
      onProgress?.(100, diff.description);
      return {
        success: false,
        updatedFiles: existingFiles,
        description: diff.description,
        requiresRebuild: false,
      };
    }

    // Apply all changes
    const allChanges = [...diff.modifiedFiles, ...diff.newFiles];

    if (allChanges.length === 0 && diff.deletedFiles.length === 0) {
      this.log(projectId, 'warning', 'No files needed changing for this edit');
      onProgress?.(100, 'No changes needed');
      return {
        success: true,
        updatedFiles: existingFiles,
        description: diff.description,
        requiresRebuild: false,
      };
    }

    // Patch each changed file on the build server
    const patchPromises = allChanges.map(async (file, i) => {
      const result = await patchWorkspaceFile(projectId, file.path, file.content);
      onProgress?.(30 + Math.round(((i + 1) / allChanges.length) * 40), `Patching ${file.name}…`);

      if (result.success) {
        // Update local cache
        fileMap.set(file.path, file);
        this.log(projectId, 'success', `Patched: ${file.path}${result.hotReload ? ' (hot reload)' : ''}`);
      } else {
        this.log(projectId, 'error', `Failed to patch ${file.path}: ${result.error}`);
      }

      return { file, success: result.success, hotReload: result.hotReload };
    });

    const patchResults = await Promise.all(patchPromises);
    const allPatched = patchResults.every(r => r.success);

    // Remove deleted files from cache
    for (const delPath of diff.deletedFiles) {
      fileMap.delete(delPath);
    }

    // Build updated file list
    const updatedFiles = Array.from(fileMap.values());

    if (diff.requiresFullRebuild) {
      // package.json changed — need full rebuild
      onProgress?.(75, 'Dependencies changed — rebuilding…');
      this.log(projectId, 'info', 'package.json changed — running full rebuild');
      this.progress(projectId, 'building', 75, 'Installing new dependencies…');

      const rebuildResult = await buildAndPreview(projectId, updatedFiles, (event) => {
        this.progress(projectId, this.mapStage(event.stage), event.progress, event.message);
        onProgress?.(event.progress, event.message);
      });

      if (rebuildResult.success && rebuildResult.previewUrl) {
        this.buildPassed.set(projectId, true);
        this.previewUrls.set(projectId, rebuildResult.previewUrl);
        this.progress(projectId, 'ready', 100, `Rebuild complete — ${diff.description} ✅`);
        this.listeners.get(projectId)?.onReady?.(rebuildResult.previewUrl);
        onProgress?.(100, 'Rebuild complete');
      } else {
        this.log(projectId, 'error', 'Rebuild failed after dependency change');
        onProgress?.(100, 'Rebuild failed');
        return { success: false, updatedFiles, description: diff.description, requiresRebuild: true };
      }
    } else {
      // Hot-reload only — preview stays the same
      onProgress?.(90, 'Applying hot reload…');
      const url = this.previewUrls.get(projectId);
      if (url) {
        this.progress(projectId, 'ready', 100, `${diff.description} ✅`);
        this.listeners.get(projectId)?.onReady?.(url);
      }
      onProgress?.(100, diff.description);
    }

    this.log(projectId, 'success', `Edit applied: ${diff.description}`);

    return {
      success: allPatched,
      updatedFiles,
      description: diff.description,
      requiresRebuild: diff.requiresFullRebuild,
    };
  }

  // ── aiFix — trigger a full rebuild with current files ─────────────────────

  async aiFix(projectId: string, errorMessage: string): Promise<string> {
    this.log(projectId, 'info', `AI Fix requested: ${errorMessage}`);
    this.progress(projectId, 'building', 30, 'Attempting AI fix...');

    const fileMap = this.fileCache.get(projectId);
    if (!fileMap) return 'Workspace not found';

    const files = Array.from(fileMap.values());

    const result = await buildAndPreview(`${projectId}-fix`, files, (event) => {
      this.progress(projectId, this.mapStage(event.stage), event.progress, event.message);
    });

    if (result.success && result.previewUrl) {
      this.buildPassed.set(projectId, true);
      this.previewUrls.set(projectId, result.previewUrl);
      this.progress(projectId, 'ready', 100, 'Fix applied ✅');
      this.listeners.get(projectId)?.onReady?.(result.previewUrl);
      return 'Fix applied — preview refreshed';
    }

    const errors = result.errors.map(e => this.formatError(e)).join('\n');
    this.progress(projectId, 'error', 0, 'Fix did not resolve build errors');
    return `Fix attempted but errors remain:\n${errors}`;
  }

  // ── Get files for a specific project ──────────────────────────────────────

  getProjectFiles(projectId: string): GeneratedFile[] {
    const fileMap = this.fileCache.get(projectId);
    return fileMap ? Array.from(fileMap.values()) : [];
  }

  isWorkspaceActive(projectId: string): boolean {
    return this.fileCache.has(projectId) && (this.buildPassed.get(projectId) ?? false);
  }

  // ── File management ───────────────────────────────────────────────────────

  async addFile(projectId: string, file: GeneratedFile): Promise<void> {
    const fileMap = this.fileCache.get(projectId);
    if (fileMap) fileMap.set(file.path, file);
    this.progress(projectId, 'building', 50, `Adding ${file.name}...`);
    await this.wait(100);
    this.progress(projectId, 'ready', 100, `${file.name} added`);
  }

  async deleteFile(projectId: string, filePath: string): Promise<void> {
    const fileMap = this.fileCache.get(projectId);
    if (fileMap) fileMap.delete(filePath);
    this.progress(projectId, 'building', 50, `Removing ${filePath}...`);
    await this.wait(100);
    this.progress(projectId, 'ready', 100, 'File removed');
  }

  getFiles(): GeneratedFile[] {
    // Return from first active workspace (legacy API compatibility)
    for (const [, fileMap] of this.fileCache) {
      return Array.from(fileMap.values());
    }
    return [];
  }

  getFile(filePath: string): GeneratedFile | undefined {
    for (const [, fileMap] of this.fileCache) {
      const f = fileMap.get(filePath);
      if (f) return f;
    }
    return undefined;
  }

  getPreviewUrl(): string | null {
    for (const [, url] of this.previewUrls) return url;
    return null;
  }

  isBuildPassed(): boolean {
    for (const [, passed] of this.buildPassed) return passed;
    return false;
  }

  // ── Stop workspace ────────────────────────────────────────────────────────

  stopWorkspace(projectId: string): void {
    this.listeners.delete(projectId);
    this.fileCache.delete(projectId);
    this.previewUrls.delete(projectId);
    this.buildPassed.delete(projectId);
    // Tell build server to clean up
    stopWorkspace(projectId).catch(() => { /* ignore */ });
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  private mapStage(stage: string): WStage {
    const map: Record<string, WStage> = {
      writing: 'generating',
      installing: 'installing',
      building: 'building',
      repairing: 'building',
      starting: 'starting',
      ready: 'ready',
      error: 'error',
    };
    return map[stage] ?? 'building';
  }

  private formatError(e: CompilerError): string {
    if (e.line > 0) return `${e.file}:${e.line}:${e.col} — ${e.code}: ${e.message}`;
    return `${e.file}: ${e.message}`;
  }

  private progress(id: string, stage: WStage, progress: number, message: string): void {
    this.listeners.get(id)?.onProgress?.({ stage, progress, message });
  }

  private log(id: string, type: BuildLog['type'], message: string): void {
    this.listeners.get(id)?.onLog?.({
      id: generateId(),
      type,
      message,
      timestamp: new Date().toISOString(),
    });
  }

  private console(id: string, type: ConsoleMessage['type'], message: string, source?: string): void {
    this.listeners.get(id)?.onConsole?.({
      id: generateId(),
      type,
      message,
      timestamp: new Date().toISOString(),
      source,
    });
  }

  private wait(ms: number): Promise<void> {
    return new Promise(r => setTimeout(r, ms));
  }
}

export const workspaceService = new WorkspaceService();
