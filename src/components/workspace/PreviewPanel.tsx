import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';
import {
  RefreshCw, ExternalLink, Maximize2, Monitor, Tablet, Smartphone,
  Circle, Play, Loader2, AlertCircle, CheckCircle, XCircle,
} from 'lucide-react';
import { Button } from '../ui/Button';
import type { BuildProgress, BuildLog } from '../../types';

interface PreviewPanelProps {
  previewUrl: string | null;
  progress: BuildProgress;
  buildLogs: BuildLog[];
  onReload: () => void;
  onOpenNewTab: () => void;
  onToggleFullscreen: () => void;
  className?: string;
}

type DeviceMode = 'desktop' | 'tablet' | 'mobile';

export const PreviewPanel: React.FC<PreviewPanelProps> = ({
  previewUrl,
  progress,
  buildLogs,
  onReload,
  onOpenNewTab,
  onToggleFullscreen,
  className,
}) => {
  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desktop');
  const [showLogs, setShowLogs] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const getDeviceWidth = () => {
    switch (deviceMode) {
      case 'tablet': return '768px';
      case 'mobile': return '375px';
      default: return '100%';
    }
  };

  const getStatusIcon = () => {
    switch (progress.stage) {
      case 'ready':
        return <CheckCircle className="h-4 w-4 text-emerald-400" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-400" />;
      case 'idle':
        return <Circle className="h-4 w-4 text-[#6e7681]" />;
      default:
        return <Loader2 className="h-4 w-4 animate-spin text-blue-400" />;
    }
  };

  const getStatusColor = () => {
    switch (progress.stage) {
      case 'ready': return 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400';
      case 'error': return 'bg-red-500/10 border-red-500/30 text-red-400';
      default: return 'bg-blue-500/10 border-blue-500/30 text-blue-400';
    }
  };

  return (
    <div className={cn('flex flex-col h-full bg-[#0d1117]', className)}>
      {/* Preview Toolbar */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#161b22] border-b border-[#30363d]">
        <div className="flex items-center gap-3">
          {/* Status */}
          <div className={cn('flex items-center gap-2 px-3 py-1.5 rounded-lg border', getStatusColor())}>
            {getStatusIcon()}
            <span className="text-xs font-medium capitalize">
              {progress.stage === 'idle' ? 'Not Started' : progress.stage}
            </span>
            {progress.stage !== 'idle' && progress.stage !== 'ready' && progress.stage !== 'error' && (
              <span className="text-xs opacity-70">({progress.progress}%)</span>
            )}
          </div>

          {/* Device toggles */}
          <div className="flex items-center gap-1 bg-[#21262d] rounded-lg p-1">
            <button
              onClick={() => setDeviceMode('desktop')}
              className={cn(
                'p-1.5 rounded transition-colors',
                deviceMode === 'desktop' ? 'bg-[#30363d] text-white' : 'text-[#6e7681] hover:text-white'
              )}
              title="Desktop"
            >
              <Monitor className="h-4 w-4" />
            </button>
            <button
              onClick={() => setDeviceMode('tablet')}
              className={cn(
                'p-1.5 rounded transition-colors',
                deviceMode === 'tablet' ? 'bg-[#30363d] text-white' : 'text-[#6e7681] hover:text-white'
              )}
              title="Tablet"
            >
              <Tablet className="h-4 w-4" />
            </button>
            <button
              onClick={() => setDeviceMode('mobile')}
              className={cn(
                'p-1.5 rounded transition-colors',
                deviceMode === 'mobile' ? 'bg-[#30363d] text-white' : 'text-[#6e7681] hover:text-white'
              )}
              title="Mobile"
            >
              <Smartphone className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Toggle logs */}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowLogs(!showLogs)}
            className={cn(
              'text-xs',
              showLogs ? 'bg-[#30363d] text-white' : 'text-[#6e7681] hover:text-white'
            )}
          >
            {showLogs ? 'Hide Logs' : 'Show Logs'}
          </Button>

          {/* Actions */}
          <Button
            size="sm"
            variant="ghost"
            onClick={onReload}
            disabled={progress.stage !== 'ready'}
            className="text-[#6e7681] hover:text-white"
          >
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={onOpenNewTab}
            disabled={!previewUrl}
            className="text-[#6e7681] hover:text-white"
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={onToggleFullscreen}
            className="text-[#6e7681] hover:text-white"
          >
            <Maximize2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Progress bar */}
      {progress.stage !== 'idle' && progress.stage !== 'ready' && progress.stage !== 'error' && (
        <div className="px-3 py-2 bg-[#161b22] border-b border-[#30363d]">
          <div className="flex items-center gap-2 mb-1">
            <Loader2 className="h-3 w-3 animate-spin text-blue-400" />
            <span className="text-xs text-[#8b949e]">{progress.message}</span>
          </div>
          <div className="h-1 bg-[#30363d] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
              style={{ width: `${progress.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Build logs */}
      {showLogs && (
        <div className="h-48 bg-[#0d1117] border-b border-[#30363d] overflow-auto">
          <div className="p-2 font-mono text-xs">
            {buildLogs.map((log) => (
              <div
                key={log.id}
                className={cn(
                  'flex items-start gap-2 py-0.5',
                  log.type === 'error' ? 'text-red-400' :
                  log.type === 'warning' ? 'text-yellow-400' :
                  log.type === 'success' ? 'text-emerald-400' :
                  'text-[#8b949e]'
                )}
              >
                <span className="text-[#484f58] shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </span>
                <span className="uppercase text-[10px] opacity-70 shrink-0 w-16">
                  {log.type}
                </span>
                <span>{log.message}</span>
              </div>
            ))}
            {buildLogs.length === 0 && (
              <div className="text-[#484f58] text-center py-4">
                No build logs yet
              </div>
            )}
          </div>
        </div>
      )}

      {/* Preview iframe */}
      <div className="flex-1 flex items-center justify-center p-4 overflow-auto">
        {progress.stage === 'ready' && previewUrl && previewUrl.trim() ? (
          <div
            className="bg-white rounded-lg overflow-hidden transition-all duration-300"
            style={{
              width: getDeviceWidth(),
              minHeight: deviceMode === 'mobile' ? '667px' : '600px',
              maxHeight: 'calc(100% - 20px)',
              boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
            }}
          >
            <div className="h-8 bg-[#e6edf3] border-b flex items-center px-3 gap-2">
              <div className="flex gap-1.5">
                <div className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                <div className="h-3 w-3 rounded-full bg-[#febc2e]" />
                <div className="h-3 w-3 rounded-full bg-[#28c840]" />
              </div>
              <div className="flex-1 text-xs text-[#57606a] truncate text-center pr-16">
                {previewUrl}
              </div>
            </div>
            <iframe
              ref={iframeRef}
              src={previewUrl}
              className="w-full h-[calc(100%-32px)] border-0"
              sandbox="allow-forms allow-modals allow-popups allow-presentation allow-same-origin allow-scripts allow-top-navigation allow-popups-to-escape-sandbox"
              title="Preview"
              allow="camera; microphone; geolocation"
              referrerPolicy="same-origin"
            />
          </div>
        ) : (
          <div className="text-center text-[#6e7681]">
            {progress.stage === 'idle' ? (
              <>
                <Play className="h-12 w-12 mx-auto mb-3 opacity-30" />
                <p className="text-sm">Start the workspace to see preview</p>
              </>
            ) : progress.stage === 'error' ? (
              <>
                <AlertCircle className="h-12 w-12 mx-auto mb-3 text-red-400" />
                <p className="text-sm text-red-400 mb-2">Build failed</p>
                <p className="text-xs opacity-70">{progress.message}</p>
              </>
            ) : progress.stage === 'ready' && !previewUrl ? (
              <>
                <AlertCircle className="h-12 w-12 mx-auto mb-3 text-yellow-400" />
                <p className="text-sm text-yellow-400 mb-2">Preview URL missing</p>
                <p className="text-xs opacity-70">Build completed but no preview URL was provided</p>
              </>
            ) : (
              <>
                <Loader2 className="h-12 w-12 mx-auto mb-3 animate-spin text-blue-400" />
                <p className="text-sm">{progress.message}</p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#161b22] border-t border-[#30363d] text-xs text-[#6e7681]">
        <div className="flex items-center gap-4">
          <span>{previewUrl || 'No preview'}</span>
          <span>{deviceMode.charAt(0).toUpperCase() + deviceMode.slice(1)}</span>
        </div>
        <div className="flex items-center gap-4">
          <span>{buildLogs.filter(l => l.type === 'error').length} errors</span>
          <span>{buildLogs.filter(l => l.type === 'warning').length} warnings</span>
        </div>
      </div>
    </div>
  );
};

export default PreviewPanel;