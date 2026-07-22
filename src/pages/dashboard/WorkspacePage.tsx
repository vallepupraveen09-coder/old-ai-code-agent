import React, { useState, useCallback, useEffect } from 'react';
import {
  Sparkles, ChevronRight, FileCode2, FolderOpen, Save, Download, RotateCw,
  Play, Settings, Terminal, Check, Loader2, X, Maximize2, ExternalLink,
  Smartphone, Tablet, Monitor, RefreshCw, Zap, AlertTriangle, Bug,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { CodeEditor } from '../../components/workspace/CodeEditor';
import { PreviewPanel } from '../../components/workspace/PreviewPanel';
import { ProjectExplorer } from '../../components/workspace/ProjectExplorer';
import { ConsolePanel } from '../../components/workspace/ConsolePanel';
import { useAuthStore } from '../../store/authStore';
import { workspaceService } from '../../services/workspaceService';
import type { GenerationResult, GeneratedFile, BuildProgress, BuildLog, ConsoleMessage } from '../../types';
import { cn, downloadFile } from '../../lib/utils';
import { generateId } from '../../lib/utils';
import toast from 'react-hot-toast';

interface WorkspacePageProps {
  result: GenerationResult;
  onClose: () => void;
}

type DeviceMode = 'desktop' | 'tablet' | 'mobile';

export const WorkspacePage: React.FC<WorkspacePageProps> = ({ result, onClose }) => {
  const { user } = useAuthStore();
  
  // Workspace state
  const [activeFile, setActiveFile] = useState<GeneratedFile | null>(result.files[0] || null);
  const [files, setFiles] = useState<GeneratedFile[]>(result.files);
  const [progress, setProgress] = useState<BuildProgress>({ stage: 'idle', progress: 0, message: 'Ready to start' });
  const [buildLogs, setBuildLogs] = useState<BuildLog[]>([]);
  const [consoleMessages, setConsoleMessages] = useState<ConsoleMessage[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showConsole, setShowConsole] = useState(true);
  const [aiEditPrompt, setAiEditPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const projectId = result.projectTitle.toLowerCase().replace(/\s+/g, '-');

  // Start workspace when component mounts
  useEffect(() => {
    startWorkspace();
    return () => {
      workspaceService.stopWorkspace(projectId);
    };
  }, [projectId]);

  const startWorkspace = async () => {
    setIsLoading(true);
    setProgress({ stage: 'analyzing', progress: 10, message: 'Analyzing project...' });

    try {
      await workspaceService.startWorkspace(projectId, files, {
        onProgress: (p) => setProgress(p),
        onLog: (log) => setBuildLogs(prev => [...prev, log]),
        onConsole: (msg) => setConsoleMessages(prev => [...prev, msg]),
        onError: (errorMsg) => {
          setBuildLogs(prev => [...prev, {
            id: generateId(),
            type: 'error',
            message: errorMsg,
            timestamp: new Date().toISOString()
          }]);
        },
        onReady: (url) => {
          setPreviewUrl(url);
          setProgress({ stage: 'ready', progress: 100, message: 'Preview ready!' });
          setIsLoading(false);
        }
      });
    } catch (error) {
      toast.error('Failed to start workspace');
      setIsLoading(false);
    }
  };

  const handleFileChange = useCallback(async (content: string) => {
    if (!activeFile) return;
    
    try {
      await workspaceService.editFile(projectId, activeFile.path, content);
      
      // Update file in state
      setFiles(prev => prev.map(f => 
        f.id === activeFile.id ? { ...f, content, size: content.length } : f
      ));
      
      toast.success('File updated');
    } catch (error) {
      toast.error('Failed to update file');
    }
  }, [activeFile, projectId]);

  const handleReload = () => {
    workspaceService.stopWorkspace(projectId);
    setBuildLogs([]);
    setConsoleMessages([]);
    setPreviewUrl(null);
    startWorkspace();
  };

  const handleAiFix = async () => {
    if (!buildLogs.some(l => l.type === 'error')) {
      toast.success('No errors to fix!');
      return;
    }

    const lastError = buildLogs.filter(l => l.type === 'error').pop();
    if (!lastError) return;

    setProgress({ stage: 'building', progress: 30, message: 'Analyzing error...' });
    
    try {
      const result = await workspaceService.aiFix(projectId, lastError.message);
      toast.success(result);
      setProgress({ stage: 'ready', progress: 100, message: 'Error fixed!' });
    } catch (error) {
      toast.error('Failed to fix error');
    }
  };

  const handleDownloadAll = () => {
    const allContent = files.map(f => `// === ${f.path} ===\n${f.content}`).join('\n\n');
    const filename = result.projectTitle.toLowerCase().replace(/\s+/g, '-');
    downloadFile(allContent, `${filename}.zip`, 'application/zip');
    toast.success('Project downloaded!');
  };

  const handleAddFile = () => {
    toast.success('File creation coming soon!', { icon: '📄' });
  };

  const handleDeleteFile = (path: string) => {
    setFiles(prev => prev.filter(f => f.path !== path));
    if (activeFile?.path === path) {
      setActiveFile(files[0] || null);
    }
    toast.success('File deleted');
  };

  const handleClearLogs = () => {
    setBuildLogs([]);
    setConsoleMessages([]);
  };

  const handleAiEdit = () => {
    if (!aiEditPrompt.trim()) return;
    setIsEditing(true);
    // Simulate AI editing
    setTimeout(() => {
      setIsEditing(false);
      setAiEditPrompt('');
      toast.success('AI edit applied!');
    }, 2000);
  };

  return (
    <div className={cn(
      'h-full flex flex-col bg-[#0d1117] animate-fade-in',
      isFullscreen ? 'fixed inset-0 z-50' : ''
    )}>
      {/* Workspace Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#161b22] border-b border-[#30363d]">
        <div className="flex items-center gap-4">
          <button
            onClick={onClose}
            className="p-1.5 text-[#6e7681] hover:text-white hover:bg-[#21262d] rounded transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-sm font-semibold text-[#e6edf3] flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-yellow-400" />
              {result.projectTitle}
            </h1>
            <p className="text-xs text-[#6e7681]">
              {files.length} files • {result.techStack.slice(0, 3).join(', ')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Device toggle */}
          <div className="flex items-center gap-1 bg-[#21262d] rounded-lg p-1 mr-4">
            {[
              { mode: 'desktop' as DeviceMode, icon: Monitor, label: 'Desktop' },
              { mode: 'tablet' as DeviceMode, icon: Tablet, label: 'Tablet' },
              { mode: 'mobile' as DeviceMode, icon: Smartphone, label: 'Mobile' },
            ].map(({ mode, icon: Icon, label }) => (
              <button
                key={mode}
                onClick={() => setDeviceMode(mode)}
                className={cn(
                  'p-1.5 rounded transition-colors',
                  deviceMode === mode
                    ? 'bg-[#30363d] text-white'
                    : 'text-[#6e7681] hover:text-white'
                )}
                title={label}
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>

          {/* Actions */}
          <Button
            size="sm"
            variant="ghost"
            onClick={handleReload}
            disabled={isLoading}
            className="text-[#6e7681] hover:text-white"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowConsole(!showConsole)}
            className={cn(
              'text-[#6e7681] hover:text-white',
              showConsole && 'text-blue-400'
            )}
          >
            <Terminal className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="text-[#6e7681] hover:text-white"
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
          <div className="w-px h-6 bg-[#30363d] mx-2" />
          <Button
            size="sm"
            variant="outline"
            onClick={handleDownloadAll}
            className="border-[#30363d] text-[#8b949e] hover:text-white hover:bg-[#21262d]"
          >
            <Download className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            onClick={handleReload}
            disabled={isLoading}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <Play className="h-4 w-4" />
            {isLoading ? 'Starting...' : 'Run'}
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Project Explorer */}
        <div className="w-64 flex-shrink-0 border-r border-[#30363d]">
          <ProjectExplorer
            files={files}
            activeFile={activeFile}
            onSelectFile={setActiveFile}
            onAddFile={handleAddFile}
            onDeleteFile={handleDeleteFile}
            className="h-full"
          />
        </div>

        {/* Center Panel - Editor */}
        <div className="flex-1 flex flex-col min-w-0">
          <CodeEditor
            file={activeFile}
            onChange={handleFileChange}
            theme="vs-dark"
          />
        </div>

        {/* Right Panel - Preview */}
        <div className="w-[45%] flex-shrink-0 border-l border-[#30363d]">
          <PreviewPanel
            previewUrl={previewUrl}
            progress={progress}
            buildLogs={buildLogs}
            onReload={handleReload}
            onOpenNewTab={() => previewUrl && window.open(previewUrl, '_blank')}
            onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
            className="h-full"
          />
        </div>
      </div>

      {/* Bottom Panel - Console */}
      {showConsole && (
        <ConsolePanel
          logs={buildLogs}
          consoleMessages={consoleMessages}
          onClear={handleClearLogs}
          onFix={handleAiFix}
        />
      )}

      {/* AI Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#161b22] border border-[#30363d] rounded-xl p-6 w-full max-w-md">
            <div className="flex items-center gap-3 mb-4">
              <Zap className="h-5 w-5 text-yellow-400" />
              <h3 className="text-lg font-semibold text-[#e6edf3]">AI Edit</h3>
            </div>
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
            </div>
            <p className="text-center text-[#6e7681] text-sm">Applying AI changes...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkspacePage;