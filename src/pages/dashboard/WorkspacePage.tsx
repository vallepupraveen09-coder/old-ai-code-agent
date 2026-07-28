import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  Sparkles, Download, RotateCw, Play, Terminal, Check, Loader2,
  X, Maximize2, ExternalLink, Smartphone, Tablet, Monitor,
  RefreshCw, Zap, Send, FileCode2, ChevronRight,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { CodeEditor } from '../../components/workspace/CodeEditor';
import { PreviewPanel } from '../../components/workspace/PreviewPanel';
import { ProjectExplorer } from '../../components/workspace/ProjectExplorer';
import { ConsolePanel } from '../../components/workspace/ConsolePanel';
import { useAuthStore } from '../../store/authStore';
import { workspaceService } from '../../services/workspaceService';
import { useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import { useLogHistory } from '../../hooks/useGenerationPersistence';
import { QUERY_KEYS } from '../../hooks/useGenerationPersistence';
import type { GenerationResult, GeneratedFile, BuildProgress, BuildLog, ConsoleMessage } from '../../types';
import { cn, downloadFile } from '../../lib/utils';
import { generateId } from '../../lib/utils';
import toast from 'react-hot-toast';

interface WorkspacePageProps {
  result: GenerationResult;
  onClose: () => void;
  projectId?: string;   // backend project id (from persistence)
}

type DeviceMode = 'desktop' | 'tablet' | 'mobile';

export const WorkspacePage: React.FC<WorkspacePageProps> = ({ result, onClose, projectId: backendProjectId }) => {
  const { user } = useAuthStore();
  const qc = useQueryClient();
  const logHistory = useLogHistory();

  // Stable workspace id — never changes for the lifetime of this component
  const wsIdRef = useRef<string>(
    backendProjectId ?? result.projectTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')
  );
  const wsId = wsIdRef.current;

  // ── State ─────────────────────────────────────────────────────────────────
  const [files, setFiles] = useState<GeneratedFile[]>(result.files);
  const [activeFile, setActiveFile] = useState<GeneratedFile | null>(result.files[0] ?? null);
  const [progress, setProgress] = useState<BuildProgress>({ stage: 'idle', progress: 0, message: 'Ready to start' });
  const [buildLogs, setBuildLogs] = useState<BuildLog[]>([]);
  const [consoleMessages, setConsoleMessages] = useState<ConsoleMessage[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showConsole, setShowConsole] = useState(true);

  // AI edit bar state
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiEditing, setIsAiEditing] = useState(false);
  const [editProgress, setEditProgress] = useState(0);
  const [editMessage, setEditMessage] = useState('');
  const [editHistory, setEditHistory] = useState<string[]>([]);
  const [showEditHistory, setShowEditHistory] = useState(false);

  const addLog = useCallback((type: BuildLog['type'], message: string) => {
    setBuildLogs(prev => [...prev, {
      id: generateId(), type, message, timestamp: new Date().toISOString(),
    }]);
  }, []);

  // ── Start workspace once on mount ─────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    const start = async () => {
      // If workspace is already active (re-mount after navigation), reuse it
      if (workspaceService.isWorkspaceActive(wsId)) {
        const url = workspaceService.getPreviewUrl();
        if (url) {
          setPreviewUrl(url);
          setProgress({ stage: 'ready', progress: 100, message: 'Preview ready (restored)' });
          const cached = workspaceService.getProjectFiles(wsId);
          if (cached.length > 0) setFiles(cached);
        }
        return;
      }

      setIsLoading(true);
      setProgress({ stage: 'analyzing', progress: 5, message: 'Starting workspace...' });

      await workspaceService.startWorkspace(wsId, files, {
        onProgress: (p) => { if (!cancelled) setProgress(p); },
        onLog: (log) => { if (!cancelled) setBuildLogs(prev => [...prev, log]); },
        onConsole: (msg) => { if (!cancelled) setConsoleMessages(prev => [...prev, msg]); },
        onError: (msg) => {
          if (!cancelled) {
            addLog('error', msg);
            setIsLoading(false);
          }
        },
        onReady: (url) => {
          if (!cancelled) {
            setPreviewUrl(url);
            setProgress({ stage: 'ready', progress: 100, message: 'Preview ready!' });
            setIsLoading(false);
          }
        },
      });
    };

    start().catch(err => {
      if (!cancelled) {
        toast.error('Failed to start workspace');
        addLog('error', err instanceof Error ? err.message : String(err));
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
      // Do NOT stop workspace on unmount — preserve it for re-mount
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wsId]);

  // ── Manual file edit (editor change) ─────────────────────────────────────
  const handleFileChange = useCallback(async (content: string) => {
    if (!activeFile) return;
    try {
      await workspaceService.editFile(wsId, activeFile.path, content);
      setFiles(prev => prev.map(f =>
        f.id === activeFile.id ? { ...f, content, size: content.length } : f
      ));
    } catch {
      toast.error('Failed to save file');
    }
  }, [activeFile, wsId]);

  // ── AI Edit (incremental — never destroys workspace) ─────────────────────
  const handleAiEdit = useCallback(async () => {
    const prompt = aiPrompt.trim();
    if (!prompt) return;

    setIsAiEditing(true);
    setEditProgress(0);
    setEditMessage('Analyzing edit request…');
    setAiPrompt('');

    try {
      const result = await workspaceService.applyIncrementalEdit(
        wsId,
        prompt,
        (pct, msg) => {
          setEditProgress(pct);
          setEditMessage(msg);
        }
      );

      if (result.success) {
        // Update local file state with only what changed
        setFiles(result.updatedFiles);

        // Update active file in Monaco editor if it was modified
        if (activeFile) {
          const updated = result.updatedFiles.find(f => f.path === activeFile.path);
          if (updated && updated.content !== activeFile.content) {
            setActiveFile({ ...updated });
          }
        }

        // Add to edit history
        setEditHistory(prev => [`✓ ${result.description}`, ...prev.slice(0, 9)]);

        // Log history entry for this edit (non-blocking)
        logHistory.mutate({
          prompt: `Edit: ${prompt}`,
          projectId: backendProjectId,
          projectTitle: result.description,
          status: 'success',
          tokensUsed: Math.round(prompt.length * 2),
          responseTime: 0,
        });

        // PATCH the backend project with updated files
        if (backendProjectId) {
          api.patch(`/projects/${backendProjectId}`, {
            files: result.updatedFiles,
            updatedAt: new Date().toISOString(),
          }).catch(() => { /* non-fatal */ });

          qc.invalidateQueries({ queryKey: [QUERY_KEYS.PROJECTS] });
          qc.invalidateQueries({ queryKey: [QUERY_KEYS.HISTORY] });
        }

        toast.success(`✅ ${result.description}`);
        addLog('success', `Edit applied: ${result.description}`);
      } else {
        // Real failure — files were NOT changed
        const errMsg = result.description.startsWith('Could not automatically apply')
          ? result.description
          : `Edit failed: ${result.description}`;
        addLog('warning', errMsg);
        toast.error(errMsg, { duration: 4000 });
        setEditHistory(prev => [`✗ ${prompt.slice(0, 40)}`, ...prev.slice(0, 9)]);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Edit failed';
      addLog('error', msg);
      toast.error(msg);
    } finally {
      setIsAiEditing(false);
      setEditProgress(0);
      setEditMessage('');
    }
  }, [aiPrompt, wsId, activeFile, backendProjectId, logHistory, qc, addLog]);

  // ── Reload workspace ─────────────────────────────────────────────────────
  const handleReload = useCallback(() => {
    workspaceService.stopWorkspace(wsId);
    setBuildLogs([]);
    setConsoleMessages([]);
    setPreviewUrl(null);
    setIsLoading(true);
    setProgress({ stage: 'analyzing', progress: 5, message: 'Restarting workspace…' });

    workspaceService.startWorkspace(wsId, files, {
      onProgress: setProgress,
      onLog: (log) => setBuildLogs(prev => [...prev, log]),
      onConsole: (msg) => setConsoleMessages(prev => [...prev, msg]),
      onError: (msg) => { addLog('error', msg); setIsLoading(false); },
      onReady: (url) => { setPreviewUrl(url); setProgress({ stage: 'ready', progress: 100, message: 'Preview ready!' }); setIsLoading(false); },
    }).catch(() => setIsLoading(false));
  }, [wsId, files, addLog]);

  // ── AI Fix ────────────────────────────────────────────────────────────────
  const handleAiFix = useCallback(async () => {
    const lastError = [...buildLogs].reverse().find(l => l.type === 'error');
    if (!lastError) { toast.success('No errors to fix!'); return; }
    setProgress({ stage: 'building', progress: 30, message: 'AI is analyzing the error…' });
    try {
      const msg = await workspaceService.aiFix(wsId, lastError.message);
      toast.success(msg);
    } catch {
      toast.error('Could not auto-fix error');
    }
  }, [wsId, buildLogs]);

  // ── Download ──────────────────────────────────────────────────────────────
  const handleDownload = useCallback(() => {
    const content = files.map(f => `// === ${f.path} ===\n${f.content}`).join('\n\n');
    downloadFile(content, `${result.projectTitle.replace(/\s+/g, '-').toLowerCase()}.txt`);
    toast.success('Project downloaded!');
  }, [files, result.projectTitle]);

  // ── File management ───────────────────────────────────────────────────────
  const handleDeleteFile = useCallback((path: string) => {
    setFiles(prev => prev.filter(f => f.path !== path));
    if (activeFile?.path === path) {
      setActiveFile(files.find(f => f.path !== path) ?? null);
    }
  }, [activeFile, files]);

  return (
    <div className={cn(
      'h-full flex flex-col bg-[#0d1117] animate-fade-in',
      isFullscreen ? 'fixed inset-0 z-50' : ''
    )}>
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#161b22] border-b border-[#30363d] flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button onClick={onClose} className="p-1.5 text-[#6e7681] hover:text-white hover:bg-[#21262d] rounded transition-colors flex-shrink-0">
            <X className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm font-semibold text-[#e6edf3] flex items-center gap-1.5 truncate">
              <Sparkles className="h-3.5 w-3.5 text-yellow-400 flex-shrink-0" />
              {result.projectTitle}
            </h1>
            <p className="text-xs text-[#6e7681]">
              {files.length} files · {result.techStack.slice(0, 3).join(', ')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Device mode */}
          <div className="flex items-center gap-0.5 bg-[#21262d] rounded-lg p-0.5 mr-2">
            {([['desktop', Monitor], ['tablet', Tablet], ['mobile', Smartphone]] as const).map(([mode, Icon]) => (
              <button key={mode} onClick={() => setDeviceMode(mode as DeviceMode)}
                className={cn('p-1.5 rounded transition-colors', deviceMode === mode ? 'bg-[#30363d] text-white' : 'text-[#6e7681] hover:text-white')}>
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
          <Button size="sm" variant="ghost" onClick={handleReload} disabled={isLoading} className="text-[#6e7681] hover:text-white h-7 px-2">
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setShowConsole(s => !s)} className={cn('text-[#6e7681] hover:text-white h-7 px-2', showConsole && 'text-blue-400')}>
            <Terminal className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setIsFullscreen(s => !s)} className="text-[#6e7681] hover:text-white h-7 px-2">
            <Maximize2 className="h-3.5 w-3.5" />
          </Button>
          <div className="w-px h-5 bg-[#30363d] mx-1" />
          <Button size="sm" variant="outline" onClick={handleDownload} className="border-[#30363d] text-[#8b949e] hover:text-white hover:bg-[#21262d] h-7 px-2">
            <Download className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" onClick={handleReload} disabled={isLoading} className="bg-emerald-600 hover:bg-emerald-700 text-white h-7 px-3 text-xs">
            <Play className="h-3.5 w-3.5" />
            {isLoading ? 'Starting…' : 'Run'}
          </Button>
        </div>
      </div>

      {/* ── AI Edit Bar ─────────────────────────────────────────────────────── */}
      <div className="flex-shrink-0 bg-[#161b22] border-b border-[#30363d] px-3 py-2">
        {isAiEditing ? (
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-[#8b949e]">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-400" />
              <span className="text-blue-400">{editMessage}</span>
              <span className="ml-auto">{editProgress}%</span>
            </div>
            <div className="h-1 bg-[#30363d] rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full transition-all duration-300" style={{ width: `${editProgress}%` }} />
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-yellow-400 flex-shrink-0" />
            <input
              value={aiPrompt}
              onChange={e => setAiPrompt(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAiEdit(); } }}
              placeholder="Describe a change… e.g. 'Add dark mode', 'Add search bar', 'Change color to purple'"
              className="flex-1 bg-[#0d1117] border border-[#30363d] rounded-lg px-3 py-1.5 text-sm text-[#e6edf3] placeholder-[#6e7681] focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20"
            />
            <button
              onClick={handleAiEdit}
              disabled={!aiPrompt.trim()}
              className="p-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-[#30363d] disabled:opacity-50 rounded-lg transition-colors"
              title="Apply AI edit (Enter)"
            >
              <Send className="h-4 w-4 text-white" />
            </button>
            {editHistory.length > 0 && (
              <button
                onClick={() => setShowEditHistory(s => !s)}
                className="p-1.5 bg-[#21262d] hover:bg-[#30363d] rounded-lg transition-colors text-[#6e7681] hover:text-white"
                title="Edit history"
              >
                <Zap className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {/* Edit history dropdown */}
        {showEditHistory && editHistory.length > 0 && (
          <div className="mt-2 bg-[#0d1117] border border-[#30363d] rounded-lg overflow-hidden">
            {editHistory.map((item, i) => (
              <div key={i} className="flex items-center gap-2 px-3 py-1.5 text-xs text-[#8b949e] hover:bg-[#21262d] cursor-pointer"
                onClick={() => { setAiPrompt(item.replace(/^✓\s*/, '')); setShowEditHistory(false); }}>
                <ChevronRight className="h-3 w-3 text-emerald-400 flex-shrink-0" />
                <span className="truncate">{item}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Main Content ─────────────────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* File explorer */}
        <div className="w-56 flex-shrink-0 border-r border-[#30363d]">
          <ProjectExplorer
            files={files}
            activeFile={activeFile}
            onSelectFile={setActiveFile}
            onAddFile={() => toast('File creation coming soon', { icon: '📄' })}
            onDeleteFile={handleDeleteFile}
            className="h-full"
          />
        </div>

        {/* Code editor */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <CodeEditor
            file={activeFile}
            onChange={handleFileChange}
            theme="vs-dark"
          />
        </div>

        {/* Preview */}
        <div className="w-[42%] flex-shrink-0 border-l border-[#30363d]">
          <PreviewPanel
            previewUrl={previewUrl}
            progress={progress}
            buildLogs={buildLogs}
            onReload={handleReload}
            onOpenNewTab={() => previewUrl && window.open(previewUrl, '_blank')}
            onToggleFullscreen={() => setIsFullscreen(s => !s)}
            className="h-full"
          />
        </div>
      </div>

      {/* ── Console ──────────────────────────────────────────────────────────── */}
      {showConsole && (
        <ConsolePanel
          logs={buildLogs}
          consoleMessages={consoleMessages}
          onClear={() => { setBuildLogs([]); setConsoleMessages([]); }}
          onFix={handleAiFix}
        />
      )}
    </div>
  );
};

export default WorkspacePage;
