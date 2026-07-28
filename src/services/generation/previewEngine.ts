/**
 * previewEngine.ts
 *
 * Connects to buildServer.cjs via SSE.
 * Named events from server:
 *   event: connected  — build server ack
 *   event: log        — { level, message, timestamp }
 *   event: stage      — { stage, progress, message }
 *   event: preview    — { previewUrl }   ← set iframe src here
 *   event: ready      — { stage, progress, message, previewUrl }
 *   event: error      — { message, errors[] }
 *
 * NO Blob URLs. NO esm.sh. NO raw TSX execution.
 * Preview iframe always loads http://localhost:<real vite port>
 */

import type { GeneratedFile } from '../../types';

// Route all build server requests through the Vite dev server proxy (/__build → :3002)
// This avoids browser CORS restrictions and large-body cross-origin fetch failures.
// In production builds (no Vite proxy), fall back to direct URL.
const BUILD_SERVER =
  typeof import.meta !== 'undefined' && import.meta.env?.DEV
    ? '/__build'
    : 'http://localhost:3002';

export interface CompilerError {
  file: string;
  line: number;
  col: number;
  severity: 'error' | 'warning';
  code: string;
  message: string;
}

export interface BuildLogEntry {
  level: 'info' | 'error' | 'warning' | 'success';
  message: string;
  timestamp: string;
}

export interface PreviewBuildResult {
  success: boolean;
  previewUrl: string | null;
  errors: CompilerError[];
  warnings: CompilerError[];
  logs: BuildLogEntry[];
}

export type BuildProgressCallback = (event: {
  stage: string;
  progress: number;
  message: string;
  logs: BuildLogEntry[];
  errors?: CompilerError[];
}) => void;

export async function checkBuildServer(): Promise<boolean> {
  try {
    const res = await fetch(`${BUILD_SERVER}/health`, {
      signal: AbortSignal.timeout(3000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function buildAndPreview(
  projectId: string,
  files: GeneratedFile[],
  onProgress?: BuildProgressCallback
): Promise<PreviewBuildResult> {
  const logs: BuildLogEntry[] = [];

  const log = (level: BuildLogEntry['level'], message: string): BuildLogEntry => {
    const e: BuildLogEntry = { level, message, timestamp: new Date().toISOString() };
    logs.push(e);
    return e;
  };

  // 1. Check server is up
  const up = await checkBuildServer();
  if (!up) {
    const msg = 'Build server is not running. Start it with: node buildServer.cjs';
    log('error', msg);
    onProgress?.({ stage: 'error', progress: 0, message: msg, logs });
    return {
      success: false, previewUrl: null,
      errors: [{ file: 'server', line: 0, col: 0, severity: 'error', code: 'SERVER', message: msg }],
      warnings: [], logs,
    };
  }

  // 2. POST to /build/:id and stream SSE
  return new Promise<PreviewBuildResult>(resolve => {
    const payload = JSON.stringify({
      files: files.map(f => ({ path: f.path, content: f.content ?? '' })),
    });

    onProgress?.({ stage: 'writing', progress: 5, message: 'Sending files to build server...', logs });

    fetch(`${BUILD_SERVER}/build/${encodeURIComponent(projectId)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
    }).then(async response => {
      if (!response.ok || !response.body) {
        const text = await response.text().catch(() => 'unknown error');
        const msg = `Build server HTTP error ${response.status}: ${text}`;
        log('error', msg);
        onProgress?.({ stage: 'error', progress: 0, message: msg, logs });
        resolve({ success: false, previewUrl: null, errors: [{ file: 'server', line: 0, col: 0, severity: 'error', code: 'HTTP', message: msg }], warnings: [], logs });
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let previewUrl: string | null = null;

      const processStream = async () => {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          // SSE messages end with \n\n
          const messages = buffer.split('\n\n');
          buffer = messages.pop() ?? '';

          for (const msg of messages) {
            // Parse named event + data
            const eventMatch = msg.match(/^event:\s*(\S+)/m);
            const dataMatch = msg.match(/^data:\s*(.+)/m);
            if (!dataMatch) continue;

            const eventName = eventMatch?.[1] ?? 'message';
            let data: Record<string, unknown>;
            try { data = JSON.parse(dataMatch[1]); }
            catch { continue; }

            switch (eventName) {
              case 'connected':
                log('info', String(data['message'] ?? 'Build server connected'));
                break;

              case 'log': {
                const level = String(data['level'] ?? 'info') as BuildLogEntry['level'];
                const message = String(data['message'] ?? '');
                log(level, message);
                break;
              }

              case 'stage': {
                const stage   = String(data['stage'] ?? 'building');
                const progress = Number(data['progress'] ?? 50);
                const message  = String(data['message'] ?? '');
                log('info', message);
                onProgress?.({ stage, progress, message, logs });
                break;
              }

              case 'preview': {
                // ← This is the key event: server found the Vite URL
                previewUrl = String(data['previewUrl'] ?? '');
                if (previewUrl) {
                  log('success', `Preview URL received: ${previewUrl}`);
                  // Notify immediately so iframe can start loading
                  onProgress?.({ stage: 'starting', progress: 90, message: `Preview at ${previewUrl}`, logs });
                }
                break;
              }

              case 'ready': {
                const url = String(data['previewUrl'] ?? previewUrl ?? '');
                const message = String(data['message'] ?? 'Preview ready');
                if (url) {
                  previewUrl = url;
                  log('success', message);
                  onProgress?.({ stage: 'ready', progress: 100, message, logs });
                  resolve({ success: true, previewUrl: url, errors: [], warnings: [], logs });
                } else {
                  const errMsg = 'Build succeeded but no preview URL was returned';
                  log('error', errMsg);
                  onProgress?.({ stage: 'error', progress: 100, message: errMsg, logs });
                  resolve({ success: false, previewUrl: null, errors: [{ file: 'server', line: 0, col: 0, severity: 'error', code: 'NO_URL', message: errMsg }], warnings: [], logs });
                }
                return;
              }

              case 'error': {
                const errors = (data['errors'] as CompilerError[] | undefined) ?? [];
                const message = String(data['message'] ?? 'Build failed');
                log('error', message);
                onProgress?.({ stage: 'error', progress: 100, message, logs, errors });
                resolve({ success: false, previewUrl: null, errors, warnings: [], logs });
                return;
              }
            }
          }
        }

        // Stream ended — if we got a preview URL, resolve success
        if (previewUrl) {
          resolve({ success: true, previewUrl, errors: [], warnings: [], logs });
        } else {
          const msg = 'Build stream ended without a preview URL';
          log('error', msg);
          resolve({ success: false, previewUrl: null, errors: [{ file: 'server', line: 0, col: 0, severity: 'error', code: 'STREAM_END', message: msg }], warnings: [], logs });
        }
      };

      processStream().catch(err => {
        const msg = err instanceof Error ? err.message : String(err);
        log('error', msg);
        resolve({ success: false, previewUrl: null, errors: [{ file: 'server', line: 0, col: 0, severity: 'error', code: 'STREAM_ERR', message: msg }], warnings: [], logs });
      });

    }).catch(err => {
      const msg = err instanceof Error ? err.message : String(err);
      log('error', msg);
      onProgress?.({ stage: 'error', progress: 0, message: msg, logs });
      resolve({ success: false, previewUrl: null, errors: [{ file: 'server', line: 0, col: 0, severity: 'error', code: 'FETCH', message: msg }], warnings: [], logs });
    });
  });
}

export async function patchWorkspaceFile(
  projectId: string,
  filePath: string,
  content: string
): Promise<{ success: boolean; hotReload: boolean; error?: string }> {
  try {
    const res = await fetch(`${BUILD_SERVER}/workspace/${encodeURIComponent(projectId)}/file`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: filePath, content }),
    });
    const json = await res.json() as { hotReload?: boolean; message?: string; error?: string };
    return { success: res.ok, hotReload: json.hotReload ?? false, error: json.error };
  } catch (e) {
    return { success: false, hotReload: false, error: e instanceof Error ? e.message : String(e) };
  }
}

export async function stopWorkspace(projectId: string): Promise<void> {
  try {
    await fetch(`${BUILD_SERVER}/workspace/${encodeURIComponent(projectId)}`, { method: 'DELETE' });
  } catch { /* ignore */ }
}
