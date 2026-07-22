import React, { useState, useRef, useEffect } from 'react';
import { cn } from '../../lib/utils';
import {
  Terminal, AlertCircle, AlertTriangle, Info, CheckCircle,
  XCircle, RefreshCw, Search, ChevronDown, ChevronUp, Trash2,
} from 'lucide-react';
import { Button } from '../ui/Button';
import type { ConsoleMessage, BuildLog } from '../../types';

interface ConsolePanelProps {
  logs: BuildLog[];
  consoleMessages: ConsoleMessage[];
  onClear: () => void;
  onFix?: () => void;
  className?: string;
}

export const ConsolePanel: React.FC<ConsolePanelProps> = ({
  logs,
  consoleMessages,
  onClear,
  onFix,
  className,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'errors' | 'warnings'>('all');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [search, setSearch] = useState('');

  const filteredLogs = logs.filter(log => {
    if (search && !log.message.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    if (activeTab === 'errors' && log.type !== 'error') return false;
    if (activeTab === 'warnings' && log.type !== 'warning') return false;
    return true;
  });

  const errorCount = logs.filter(l => l.type === 'error').length;
  const warningCount = logs.filter(l => l.type === 'warning').length;

  return (
    <div className={cn('flex flex-col bg-[#0d1117] border-t border-[#30363d]', className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#161b22] border-b border-[#30363d]">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-[#6e7681]" />
            <span className="text-sm font-medium text-[#e6edf3]">Console</span>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-1 ml-4">
            <button
              onClick={() => setActiveTab('all')}
              className={cn(
                'px-2.5 py-1 text-xs rounded transition-colors',
                activeTab === 'all'
                  ? 'bg-[#30363d] text-white'
                  : 'text-[#6e7681] hover:text-white'
              )}
            >
              All
              <span className="ml-1.5 px-1 py-0.5 bg-[#21262d] rounded text-[10px]">
                {logs.length}
              </span>
            </button>
            {errorCount > 0 && (
              <button
                onClick={() => setActiveTab('errors')}
                className={cn(
                  'px-2.5 py-1 text-xs rounded transition-colors flex items-center gap-1',
                  activeTab === 'errors'
                    ? 'bg-red-500/20 text-red-400'
                    : 'text-[#6e7681] hover:text-red-400'
                )}
              >
                <XCircle className="h-3 w-3" />
                Errors
                <span className="px-1 py-0.5 bg-red-500/20 rounded text-[10px]">
                  {errorCount}
                </span>
              </button>
            )}
            {warningCount > 0 && (
              <button
                onClick={() => setActiveTab('warnings')}
                className={cn(
                  'px-2.5 py-1 text-xs rounded transition-colors flex items-center gap-1',
                  activeTab === 'warnings'
                    ? 'bg-yellow-500/20 text-yellow-400'
                    : 'text-[#6e7681] hover:text-yellow-400'
                )}
              >
                <AlertTriangle className="h-3 w-3" />
                Warnings
                <span className="px-1 py-0.5 bg-yellow-500/20 rounded text-[10px]">
                  {warningCount}
                </span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6e7681]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter..."
              className="pl-7 pr-2 py-1 bg-[#21262d] border border-[#30363d] rounded text-xs text-[#e6edf3] placeholder-[#6e7681] w-32 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Fix button */}
          {onFix && errorCount > 0 && (
            <Button
              size="sm"
              variant="default"
              onClick={onFix}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs"
            >
              AI Fix
            </Button>
          )}

          {/* Collapse */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 text-[#6e7681] hover:text-white transition-colors"
          >
            {isCollapsed ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {/* Clear */}
          <button
            onClick={onClear}
            className="p-1 text-[#6e7681] hover:text-white transition-colors"
            title="Clear"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      {!isCollapsed && (
        <div className="flex-1 overflow-auto max-h-64 font-mono text-xs">
          {filteredLogs.length > 0 ? (
            <div className="p-2">
              {filteredLogs.map((log) => (
                <ConsoleLogItem key={log.id} log={log} />
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center h-20 text-[#6e7681]">
              <div className="text-center">
                <CheckCircle className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No {activeTab === 'all' ? '' : activeTab}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Summary footer */}
      {!isCollapsed && (
        <div className="flex items-center justify-between px-3 py-1.5 bg-[#161b22] border-t border-[#30363d] text-xs">
          <div className="flex items-center gap-4 text-[#6e7681]">
            <span>{logs.length} total</span>
            {errorCount > 0 && <span className="text-red-400">{errorCount} errors</span>}
            {warningCount > 0 && <span className="text-yellow-400">{warningCount} warnings</span>}
          </div>
          <div className="flex items-center gap-2 text-[#6e7681]">
            <span>Last update: {new Date().toLocaleTimeString()}</span>
          </div>
        </div>
      )}
    </div>
  );
};

interface ConsoleLogItemProps {
  log: BuildLog;
}

const ConsoleLogItem: React.FC<ConsoleLogItemProps> = ({ log }) => {
  const getIcon = () => {
    switch (log.type) {
      case 'error':
        return <XCircle className="h-4 w-4 text-red-400 shrink-0" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-400 shrink-0" />;
      case 'success':
        return <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />;
      default:
        return <Info className="h-4 w-4 text-blue-400 shrink-0" />;
    }
  };

  const getBgColor = () => {
    switch (log.type) {
      case 'error':
        return 'bg-red-500/5 hover:bg-red-500/10';
      case 'warning':
        return 'bg-yellow-500/5 hover:bg-yellow-500/10';
      case 'success':
        return 'bg-emerald-500/5 hover:bg-emerald-500/10';
      default:
        return 'hover:bg-[#ffffff0a]';
    }
  };

  return (
    <div
      className={cn(
        'flex items-start gap-2 py-1.5 px-2 rounded transition-colors cursor-pointer',
        getBgColor()
      )}
    >
      {getIcon()}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 text-[#6e7681]">
          <span className="text-[10px]">{new Date(log.timestamp).toLocaleTimeString()}</span>
          {log.command && (
            <span className="px-1.5 py-0.5 bg-[#30363d] rounded text-[10px]">
              {log.command}
            </span>
          )}
        </div>
        <p className={cn(
          'mt-0.5 break-words',
          log.type === 'error' ? 'text-red-400' :
          log.type === 'warning' ? 'text-yellow-400' :
          log.type === 'success' ? 'text-emerald-400' :
          'text-[#8b949e]'
        )}>
          {log.message}
        </p>
      </div>
    </div>
  );
};

export default ConsolePanel;