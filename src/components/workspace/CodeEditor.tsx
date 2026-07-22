import React, { useRef, useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import type { OnMount, OnChange } from '@monaco-editor/react';
import type { GeneratedFile } from '../../types';
import { cn } from '../../lib/utils';
import { FileCode2, Save, Download, RefreshCw } from 'lucide-react';
import { Button } from '../ui/Button';

interface CodeEditorProps {
  file: GeneratedFile | null;
  onChange?: (content: string) => void;
  theme?: 'vs-dark' | 'vs';
  readOnly?: boolean;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  file,
  onChange,
  theme = 'vs-dark',
  readOnly = false,
}) => {
  const editorRef = useRef<unknown>(null);
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (file) {
      setContent(file.content);
    }
  }, [file]);

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;

    // Configure editor
    editor.updateOptions({
      fontSize: 14,
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      minimap: { enabled: true, scale: 0.8 },
      scrollBeyondLastLine: false,
      automaticLayout: true,
      tabSize: 2,
      wordWrap: 'on',
      lineNumbers: 'on',
      renderLineHighlight: 'all',
      cursorBlinking: 'smooth',
      cursorSmoothCaretAnimation: 'on',
      smoothScrolling: true,
      padding: { top: 16, bottom: 16 },
      bracketPairColorization: { enabled: true },
      guides: {
        bracketPairs: true,
        indentation: true,
      },
    });

    // Define custom themes
    monaco.editor.defineTheme('custom-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6e7681', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'ff7b72' },
        { token: 'string', foreground: 'a5d6ff' },
        { token: 'number', foreground: '79c0ff' },
        { token: 'type', foreground: 'ffa657' },
      ],
      colors: {
        'editor.background': '#1e1e1e',
        'editor.foreground': '#e6edf3',
        'editor.lineHighlightBackground': '#ffffff0d',
        'editor.selectionBackground': '#264f78',
        'editorCursor.foreground': '#c9d1d9',
        'editorLineNumber.foreground': '#4e4e4e',
        'editorLineNumber.activeForeground': '#6e7681',
      },
    });

    if (theme === 'vs-dark') {
      monaco.editor.setTheme('custom-dark');
    }
  };

  const handleEditorChange: OnChange = (value) => {
    if (value !== undefined) {
      setContent(value);
      onChange?.(value);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    await new Promise(resolve => setTimeout(resolve, 500));
    onChange?.(content);
    setIsSaving(false);
  };

  if (!file) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#1e1e1e] text-[#6e7681]">
        <div className="text-center">
          <FileCode2 className="h-16 w-16 mx-auto mb-4 opacity-30" />
          <p className="text-sm">Select a file to edit</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#1e1e1e]">
      {/* Editor toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#252526] border-b border-[#3e3e3e]">
        <div className="flex items-center gap-3">
          <FileCode2 className="h-4 w-4 text-[#8b949e]" />
          <span className="text-sm text-[#e6edf3] font-medium">{file.name}</span>
          <span className="text-xs text-[#6e7681] px-2 py-0.5 bg-[#2d2d2d] rounded">
            {file.language}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[#6e7681]">
            {content.split('\n').length} lines
          </span>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleSave}
            isLoading={isSaving}
            className="text-[#8b949e] hover:text-white"
          >
            <Save className="h-4 w-4 mr-1" />
            Save
          </Button>
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1">
        <Editor
          height="100%"
          language={getMonacoLanguage(file.language)}
          value={content}
          onChange={handleEditorChange}
          onMount={handleEditorMount}
          theme={theme}
          options={{
            readOnly,
            domReadOnly: readOnly,
          }}
          loading={
            <div className="flex items-center justify-center h-full text-[#6e7681]">
              <RefreshCw className="h-6 w-6 animate-spin" />
            </div>
          }
        />
      </div>
    </div>
  );
};

function getMonacoLanguage(lang: string): string {
  const languageMap: Record<string, string> = {
    'typescriptreact': 'typescript',
    'javascriptreact': 'javascript',
    'plaintext': 'plaintext',
  };
  return languageMap[lang] || lang;
}

export default CodeEditor;