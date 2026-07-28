/**
 * projectStorage.ts
 *
 * Two-layer project storage:
 *
 * Layer 1 — json-server (backend): stores lightweight metadata only.
 *   Fields: id, userId, title, prompt, description, status, stack, tags,
 *           isFavorite, isPublic, createdAt, updatedAt, downloadCount, views
 *   Does NOT store file contents (would exceed json-server's body limit).
 *
 * Layer 2 — localStorage: stores full file contents keyed by projectId.
 *   Key: `acg_files_<projectId>`
 *   Value: JSON array of GeneratedFile[]
 *
 * This is the single source of truth for all project data.
 * Every page reads projects from Layer 1. When the workspace is opened,
 * files are loaded from Layer 2.
 */

import type { GeneratedFile, Project, GenerationResult } from '../types';
import api from './api';
import { generateId } from '../lib/utils';

const FILES_KEY_PREFIX = 'acg_files_';
const LAST_PROJECT_KEY = 'acg_last_project_id';

// ── File storage (localStorage) ────────────────────────────────────────────

export function saveFilesToLocal(projectId: string, files: GeneratedFile[]): void {
  try {
    localStorage.setItem(FILES_KEY_PREFIX + projectId, JSON.stringify(files));
    console.log(`[ProjectStorage] Saved ${files.length} files to localStorage for ${projectId}`);
  } catch (e) {
    console.error('[ProjectStorage] Failed to save files to localStorage:', e);
    // Try saving without content if storage is full
    const manifest = files.map(f => ({ ...f, content: '' }));
    try {
      localStorage.setItem(FILES_KEY_PREFIX + projectId, JSON.stringify(manifest));
    } catch { /* ignore */ }
  }
}

export function loadFilesFromLocal(projectId: string): GeneratedFile[] {
  try {
    const raw = localStorage.getItem(FILES_KEY_PREFIX + projectId);
    if (!raw) return [];
    return JSON.parse(raw) as GeneratedFile[];
  } catch {
    return [];
  }
}

export function deleteFilesFromLocal(projectId: string): void {
  localStorage.removeItem(FILES_KEY_PREFIX + projectId);
}

export function setLastProject(projectId: string): void {
  localStorage.setItem(LAST_PROJECT_KEY, projectId);
}

export function getLastProjectId(): string | null {
  return localStorage.getItem(LAST_PROJECT_KEY);
}

// ── Lightweight project metadata (for json-server) ─────────────────────────

function makeMetadata(
  projectId: string,
  userId: string,
  result: GenerationResult,
  prompt: string,
  stack: string[]
): Project {
  const now = new Date().toISOString();
  const resolvedStack = result.techStack.length > 0 ? result.techStack : stack;
  return {
    id: projectId,
    userId,
    title: result.projectTitle,
    description: result.projectDescription,
    prompt,
    status: 'completed',
    stack: resolvedStack,
    files: [],           // intentionally empty — files are in localStorage
    tags: resolvedStack.map(s => s.toLowerCase().replace(/\s+/g, '-')),
    isFavorite: false,
    isPublic: false,
    createdAt: now,
    updatedAt: now,
    downloadCount: 0,
    views: 0,
  };
}

// ── Combined save ──────────────────────────────────────────────────────────

export interface SaveProjectResult {
  project: Project;
  projectId: string;
}

export async function saveGeneratedProject(
  userId: string,
  result: GenerationResult,
  prompt: string,
  stack: string[],
  responseTimeMs: number
): Promise<SaveProjectResult> {
  const projectId = `proj_${generateId()}`;

  console.log(`[ProjectStorage] Saving project "${result.projectTitle}" (${projectId})`);

  // 1. Save files to localStorage (no size limit)
  saveFilesToLocal(projectId, result.files);
  setLastProject(projectId);

  // 2. Build lightweight metadata
  const project = makeMetadata(projectId, userId, result, prompt, stack);

  // 3. POST metadata to json-server (small payload — no files)
  try {
    const saved = await api.post<Project>('/projects', project);
    console.log(`[ProjectStorage] Project metadata saved to backend: ${projectId}`);
    project.id = saved.data.id;
  } catch (err) {
    console.error('[ProjectStorage] Backend save failed (using local only):', err);
    // Non-fatal — files are already in localStorage
  }

  // 4. POST history entry
  try {
    await api.post('/history', {
      id: `hist_${generateId()}`,
      userId,
      prompt,
      projectId,
      projectTitle: result.projectTitle,
      generatedAt: new Date().toISOString(),
      status: 'success',
      tokensUsed: Math.round(
        (prompt.length + result.files.reduce((s, f) => s + (f.content?.length ?? 0), 0)) / 4
      ),
      responseTime: responseTimeMs,
    });
    console.log(`[ProjectStorage] History entry saved`);
  } catch (err) {
    console.error('[ProjectStorage] History save failed:', err);
  }

  // 5. Save every file as a savedCode entry for the Saved Code page
  try {
    const codeEntries = result.files
      .filter(f => f.content && f.content.trim().length > 10)
      .slice(0, 20) // limit to 20 files per project to avoid flooding saved code
      .map(file => ({
        id: `code_${generateId()}`,
        userId,
        projectId,
        title: `${result.projectTitle} — ${file.name}`,
        code: file.content,
        language: file.language,
        description: `Generated file from "${result.projectTitle}"`,
        tags: [file.language, ...project.tags.slice(0, 2)],
        savedAt: new Date().toISOString(),
      }));

    // Save in parallel batches of 5 to avoid overwhelming json-server
    for (let i = 0; i < codeEntries.length; i += 5) {
      await Promise.all(
        codeEntries.slice(i, i + 5).map(entry => api.post('/savedCode', entry))
      );
    }
    console.log(`[ProjectStorage] ${codeEntries.length} code files saved`);
  } catch (err) {
    console.error('[ProjectStorage] Saved code save failed:', err);
  }

  return { project, projectId };
}

// ── Update project files after edit ────────────────────────────────────────

export async function updateProjectFiles(
  projectId: string,
  files: GeneratedFile[]
): Promise<void> {
  // Update localStorage
  saveFilesToLocal(projectId, files);

  // PATCH updatedAt in backend (no files — just timestamp)
  try {
    await api.patch(`/projects/${projectId}`, { updatedAt: new Date().toISOString() });
    console.log(`[ProjectStorage] Project ${projectId} updated`);
  } catch (err) {
    console.error('[ProjectStorage] Project update failed:', err);
  }
}

// ── Load project with files ────────────────────────────────────────────────

export async function loadProjectWithFiles(projectId: string): Promise<{ project: Project | null; files: GeneratedFile[] }> {
  const files = loadFilesFromLocal(projectId);

  try {
    const res = await api.get<Project>(`/projects/${projectId}`);
    console.log(`[ProjectStorage] Project loaded: ${projectId}, files: ${files.length}`);
    return { project: res.data, files };
  } catch {
    return { project: null, files };
  }
}
