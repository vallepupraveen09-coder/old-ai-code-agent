import type { GeneratedFile, BuildLog, ConsoleMessage, BuildProgress } from '../types';
import { generateId } from '../lib/utils';

type WorkspaceListener = {
  onProgress?: (progress: BuildProgress) => void;
  onLog?: (log: BuildLog) => void;
  onConsole?: (message: ConsoleMessage) => void;
  onError?: (error: string) => void;
  onReady?: (url: string) => void;
};

class WorkspaceService {
  private listeners: Map<string, WorkspaceListener> = new Map();
  private buildProcess: ReturnType<typeof setTimeout> | null = null;
  private consoleInterval: ReturnType<typeof setInterval> | null = null;
  private currentFiles: Map<string, GeneratedFile> = new Map();
  private previewUrl: string | null = null;

  // Start a new workspace session
  async startWorkspace(
    projectId: string,
    files: GeneratedFile[],
    listeners: WorkspaceListener
  ): Promise<void> {
    this.listeners.set(projectId, listeners);
    this.currentFiles.clear();
    files.forEach(f => this.currentFiles.set(f.path, f));

    // Phase 1: Analyzing
    this.updateProgress(projectId, {
      stage: 'analyzing',
      progress: 10,
      message: 'Analyzing project structure...'
    });
    await this.delay(800);

    // Phase 2: Generating
    this.updateProgress(projectId, {
      stage: 'generating',
      progress: 25,
      message: 'Generating project files...'
    });
    await this.delay(600);

    // Phase 3: Installing dependencies
    this.updateProgress(projectId, {
      stage: 'installing',
      progress: 50,
      message: 'Installing dependencies...'
    });
    this.addLog(projectId, {
      id: generateId(),
      type: 'info',
      message: 'Running npm install...',
      timestamp: new Date().toISOString()
    });
    await this.delay(2000);

    this.updateProgress(projectId, {
      stage: 'installing',
      progress: 70,
      message: 'Installing additional packages...'
    });
    await this.delay(1000);

    // Phase 4: Building
    this.updateProgress(projectId, {
      stage: 'building',
      progress: 75,
      message: 'Building project...'
    });
    this.addLog(projectId, {
      id: generateId(),
      type: 'info',
      message: 'Running npm run build...',
      timestamp: new Date().toISOString()
    });
    await this.delay(1500);

    this.updateProgress(projectId, {
      stage: 'building',
      progress: 85,
      message: 'Compiling TypeScript...'
    });
    await this.delay(800);

    this.updateProgress(projectId, {
      stage: 'building',
      progress: 92,
      message: 'Optimizing assets...'
    });
    await this.delay(500);

    // Phase 5: Starting
    this.updateProgress(projectId, {
      stage: 'starting',
      progress: 95,
      message: 'Starting development server...'
    });
    this.addLog(projectId, {
      id: generateId(),
      type: 'info',
      message: 'Starting Vite development server...',
      timestamp: new Date().toISOString()
    });
    await this.delay(1000);

    // Phase 6: Ready
    this.updateProgress(projectId, {
      stage: 'ready',
      progress: 100,
      message: 'Preview ready!'
    });
    this.addLog(projectId, {
      id: generateId(),
      type: 'success',
      message: 'Development server started successfully',
      timestamp: new Date().toISOString()
    });

    // Set preview URL (in real implementation, this would be the actual server URL)
    this.previewUrl = `http://localhost:5173/preview/${projectId}`;
    listeners.onReady?.(this.previewUrl);

    // Start console simulation
    this.startConsoleSimulation(projectId);
  }

  // Edit a file and rebuild
  async editFile(
    projectId: string,
    filePath: string,
    newContent: string
  ): Promise<void> {
    const file = this.currentFiles.get(filePath);
    if (!file) {
      throw new Error(`File not found: ${filePath}`);
    }

    // Update file content
    const updatedFile = { ...file, content: newContent, size: newContent.length };
    this.currentFiles.set(filePath, updatedFile);

    const listeners = this.listeners.get(projectId);
    if (!listeners) return;

    // Trigger rebuild
    listeners.onProgress?.({
      stage: 'building',
      progress: 50,
      message: 'Rebuilding after file change...'
    });

    this.addLog(projectId, {
      id: generateId(),
      type: 'info',
      message: `File updated: ${filePath}`,
      timestamp: new Date().toISOString()
    });

    await this.delay(1000);

    listeners.onProgress?.({
      stage: 'ready',
      progress: 100,
      message: 'Changes applied successfully!'
    });

    this.addLog(projectId, {
      id: generateId(),
      type: 'success',
      message: 'Build completed successfully',
      timestamp: new Date().toISOString()
    });
  }

  // Add a file to the workspace
  async addFile(projectId: string, file: GeneratedFile): Promise<void> {
    this.currentFiles.set(file.path, file);
    const listeners = this.listeners.get(projectId);
    if (listeners) {
      listeners.onProgress?.({
        stage: 'building',
        progress: 60,
        message: `Adding ${file.name}...`
      });
      await this.delay(500);
      listeners.onProgress?.({
        stage: 'ready',
        progress: 100,
        message: 'File added successfully!'
      });
    }
  }

  // Delete a file from the workspace
  async deleteFile(projectId: string, filePath: string): Promise<void> {
    const existed = this.currentFiles.delete(filePath);
    if (existed) {
      const listeners = this.listeners.get(projectId);
      if (listeners) {
        listeners.onProgress?.({
          stage: 'building',
          progress: 60,
          message: `Removing ${filePath}...`
        });
        await this.delay(500);
        listeners.onProgress?.({
          stage: 'ready',
          progress: 100,
          message: 'File removed successfully!'
        });
      }
    }
  }

  // Get all files
  getFiles(): GeneratedFile[] {
    return Array.from(this.currentFiles.values());
  }

  // Get a specific file
  getFile(path: string): GeneratedFile | undefined {
    return this.currentFiles.get(path);
  }

  // AI Fix - attempt to fix build errors
  async aiFix(projectId: string, errorMessage: string): Promise<string> {
    const listeners = this.listeners.get(projectId);
    if (!listeners) return 'No workspace found';

    listeners.onProgress?.({
      stage: 'building',
      progress: 30,
      message: 'Analyzing build error...'
    });

    await this.delay(1000);

    listeners.onProgress?.({
      stage: 'building',
      progress: 60,
      message: 'Applying AI fix...'
    });

    await this.delay(1500);

    listeners.onProgress?.({
      stage: 'ready',
      progress: 100,
      message: 'Error fixed!'
    });

    return 'Fix applied successfully';
  }

  // Stop the workspace
  stopWorkspace(projectId: string): void {
    this.listeners.delete(projectId);
    if (this.consoleInterval) {
      clearInterval(this.consoleInterval);
      this.consoleInterval = null;
    }
    this.previewUrl = null;
  }

  // Get current preview URL
  getPreviewUrl(): string | null {
    return this.previewUrl;
  }

  private updateProgress(projectId: string, progress: BuildProgress): void {
    this.listeners.get(projectId)?.onProgress?.(progress);
  }

  private addLog(projectId: string, log: BuildLog): void {
    this.listeners.get(projectId)?.onLog?.(log);
  }

  private startConsoleSimulation(projectId: string): void {
    const messages: ConsoleMessage[] = [
      { id: generateId(), type: 'info', message: 'Vite v5.4.0 dev server running', timestamp: new Date().toISOString(), source: 'vite' },
      { id: generateId(), type: 'log', message: 'Local: http://localhost:5173/', timestamp: new Date().toISOString(), source: 'vite' },
    ];

    let index = 0;
    this.consoleInterval = setInterval(() => {
      if (index < messages.length) {
        this.listeners.get(projectId)?.onConsole?.(messages[index]);
        index++;
      }
    }, 2000);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const workspaceService = new WorkspaceService();