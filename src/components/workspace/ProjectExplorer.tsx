import React, { useState, useMemo } from 'react';
import type { GeneratedFile } from '../../types';
import { cn } from '../../lib/utils';
import {
  ChevronRight, ChevronDown, Folder, FolderOpen, FileCode2,
  FileJson, FileText, FileImage, File, Search, Plus, MoreVertical,
} from 'lucide-react';
import { Button } from '../ui/Button';

interface ProjectExplorerProps {
  files: GeneratedFile[];
  activeFile: GeneratedFile | null;
  onSelectFile: (file: GeneratedFile) => void;
  onAddFile?: (path: string) => void;
  onDeleteFile?: (path: string) => void;
  className?: string;
}

interface FileNodeProps {
  file: GeneratedFile;
  isActive: boolean;
  onSelect: () => void;
  onDelete?: () => void;
  level?: number;
}

const FileNode: React.FC<FileNodeProps> = ({
  file,
  isActive,
  onSelect,
  onDelete,
  level = 0,
}) => {
  const [showMenu, setShowMenu] = useState(false);

  const icon = getFileIcon(file.name, file.language);

  return (
    <div className="relative">
      <button
        onClick={onSelect}
        className={cn(
          'w-full flex items-center gap-1.5 px-2 py-1 text-xs transition-colors rounded',
          isActive
            ? 'bg-[#094771] text-white'
            : 'text-[#8b949e] hover:bg-[#21262d] hover:text-[#e6edf3]'
        )}
        style={{ paddingLeft: `${8 + level * 16}px` }}
        onContextMenu={(e) => {
          e.preventDefault();
          setShowMenu(!showMenu);
        }}
      >
        <span className="shrink-0">{icon}</span>
        <span className="truncate flex-1 text-left">{file.name}</span>
        {onDelete && (
          <button
            onClick={(e) => { e.stopPropagation(); onDelete?.(); }}
            className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-[#30363d] rounded"
          >
            <MoreVertical className="h-3 w-3" />
          </button>
        )}
      </button>

      {/* Context menu */}
      {showMenu && (
        <div className="absolute right-0 top-full mt-1 bg-[#21262d] border border-[#30363d] rounded-lg shadow-xl z-50 py-1 min-w-32">
          <button
            onClick={() => { onSelect(); setShowMenu(false); }}
            className="w-full px-3 py-1.5 text-xs text-[#e6edf3] hover:bg-[#30363d] text-left"
          >
            Open
          </button>
          {onDelete && (
            <button
              onClick={() => { onDelete(); setShowMenu(false); }}
              className="w-full px-3 py-1.5 text-xs text-red-400 hover:bg-[#30363d] text-left"
            >
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export const ProjectExplorer: React.FC<ProjectExplorerProps> = ({
  files,
  activeFile,
  onSelectFile,
  onAddFile,
  onDeleteFile,
  className,
}) => {
  const [search, setSearch] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['src']));

  const toggleFolder = (folder: string) => {
    setExpandedFolders(prev => {
      const next = new Set(prev);
      if (next.has(folder)) {
        next.delete(folder);
      } else {
        next.add(folder);
      }
      return next;
    });
  };

  const filteredFiles = useMemo(() => {
    if (!search) return files;
    const lower = search.toLowerCase();
    return files.filter(f =>
      f.name.toLowerCase().includes(lower) ||
      f.path.toLowerCase().includes(lower)
    );
  }, [files, search]);

  const folderStructure = useMemo(() => {
    const structure: Record<string, GeneratedFile[]> = {};
    filteredFiles.forEach(file => {
      const parts = file.path.split('/');
      const root = parts[0] || file.path;
      if (!structure[root]) structure[root] = [];
      structure[root].push(file);
    });
    return structure;
  }, [filteredFiles]);

  const hasSubfolder = (files: GeneratedFile[]) => {
    return files.some(f => f.path.split('/').length > 1);
  };

  return (
    <div className={cn('flex flex-col h-full bg-[#252526] border-r border-[#3e3e3e]', className)}>
      {/* Header */}
      <div className="p-3 border-b border-[#3e3e3e]">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-[#6e7681] uppercase tracking-wider">
            Explorer
          </span>
          {onAddFile && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => onAddFile('src')}
              className="p-1 h-6 text-[#6e7681] hover:text-white"
            >
              <Plus className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6e7681]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search files..."
            className="w-full pl-7 pr-2 py-1.5 bg-[#21262d] border border-[#30363d] rounded-md text-xs text-[#e6edf3] placeholder-[#6e7681] focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* File tree */}
      <div className="flex-1 overflow-auto py-2">
        {/* Root folder */}
        <div className="px-2">
          <button
            onClick={() => toggleFolder('root')}
            className="flex items-center gap-1.5 w-full px-2 py-1 text-xs text-[#6e7681] hover:text-[#e6edf3] transition-colors"
          >
            {expandedFolders.has('root') ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
            <FolderOpen className="h-4 w-4 text-yellow-400" />
            <span className="font-medium">project</span>
          </button>

          {expandedFolders.has('root') && (
            <div className="mt-0.5">
              {Object.entries(folderStructure).map(([folder, folderFiles]) => (
                <FolderTree
                  key={folder}
                  folder={folder}
                  files={folderFiles}
                  level={1}
                  expandedFolders={expandedFolders}
                  onToggleFolder={toggleFolder}
                  activeFile={activeFile}
                  onSelectFile={onSelectFile}
                  onDeleteFile={onDeleteFile}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer stats */}
      <div className="p-2 border-t border-[#3e3e3e] text-xs text-[#6e7681]">
        {files.length} files
      </div>
    </div>
  );
};

interface FolderTreeProps {
  folder: string;
  files: GeneratedFile[];
  level: number;
  expandedFolders: Set<string>;
  onToggleFolder: (folder: string) => void;
  activeFile: GeneratedFile | null;
  onSelectFile: (file: GeneratedFile) => void;
  onDeleteFile?: (path: string) => void;
}

const FolderTree: React.FC<FolderTreeProps> = ({
  folder,
  files,
  level,
  expandedFolders,
  onToggleFolder,
  activeFile,
  onSelectFile,
  onDeleteFile,
}) => {
  const isExpanded = expandedFolders.has(folder);

  // Separate subfolders and files
  const { subfolders, rootFiles } = useMemo(() => {
    const sub: Record<string, GeneratedFile[]> = {};
    const roots: GeneratedFile[] = [];
    files.forEach(f => {
      const parts = f.path.split('/');
      if (parts.length > level) {
        const subfolder = parts[level];
        if (!sub[subfolder]) sub[subfolder] = [];
        sub[subfolder].push(f);
      } else {
        roots.push(f);
      }
    });
    return { subfolders: sub, rootFiles: roots };
  }, [files, level]);

  return (
    <div>
      {/* Folder header */}
      <button
        onClick={() => onToggleFolder(folder)}
        className="flex items-center gap-1.5 w-full px-2 py-1 text-xs text-[#8b949e] hover:text-[#e6edf3] transition-colors"
        style={{ paddingLeft: `${8 + level * 12}px` }}
      >
        {isExpanded ? (
          <ChevronDown className="h-3.5 w-3.5" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5" />
        )}
        {isExpanded ? (
          <FolderOpen className="h-4 w-4 text-yellow-400" />
        ) : (
          <Folder className="h-4 w-4 text-yellow-400" />
        )}
        <span>{folder}</span>
      </button>

      {/* Folder contents */}
      {isExpanded && (
        <div>
          {/* Subfolders */}
          {Object.entries(subfolders).map(([subfolder, subFiles]) => (
            <FolderTree
              key={subfolder}
              folder={subfolder}
              files={subFiles}
              level={level + 1}
              expandedFolders={expandedFolders}
              onToggleFolder={onToggleFolder}
              activeFile={activeFile}
              onSelectFile={onSelectFile}
              onDeleteFile={onDeleteFile}
            />
          ))}

          {/* Root files in this folder */}
          {rootFiles.map(file => (
            <FileNode
              key={file.id}
              file={file}
              isActive={activeFile?.id === file.id}
              onSelect={() => onSelectFile(file)}
              onDelete={onDeleteFile ? () => onDeleteFile(file.path) : undefined}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

function getFileIcon(name: string, language: string) {
  const ext = name.split('.').pop()?.toLowerCase();

  if (['tsx', 'ts', 'jsx', 'js'].includes(ext || '')) {
    return <FileCode2 className="h-4 w-4 text-blue-400" />;
  }
  if (ext === 'json') {
    return <FileJson className="h-4 w-4 text-yellow-400" />;
  }
  if (ext === 'md') {
    return <FileText className="h-4 w-4 text-gray-400" />;
  }
  if (['png', 'jpg', 'jpeg', 'gif', 'svg'].includes(ext || '')) {
    return <FileImage className="h-4 w-4 text-purple-400" />;
  }
  if (ext === 'css') {
    return <File className="h-4 w-4 text-blue-300" />;
  }

  // Fallback based on language
  const langIcons: Record<string, React.ReactNode> = {
    typescriptreact: <FileCode2 className="h-4 w-4 text-blue-400" />,
    typescript: <FileCode2 className="h-4 w-4 text-blue-400" />,
    javascriptreact: <FileCode2 className="h-4 w-4 text-yellow-400" />,
    javascript: <FileCode2 className="h-4 w-4 text-yellow-400" />,
    css: <File className="h-4 w-4 text-blue-300" />,
    json: <FileJson className="h-4 w-4 text-yellow-400" />,
    markdown: <FileText className="h-4 w-4 text-gray-400" />,
  };

  return langIcons[language] || <File className="h-4 w-4 text-[#8b949e]" />;
}

export default ProjectExplorer;