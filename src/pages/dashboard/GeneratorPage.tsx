import { useState, useRef, useEffect } from 'react';
import {
  Sparkles, Download, Copy, RotateCw, Save, ChevronRight,
  FileCode2, FolderOpen, Check, Loader2, Zap, Code2,
  Mic, MicOff, AlertCircle, Play, ArrowRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import { simulateGeneration } from '../../services/generatorService';
import { useCreateProject } from '../../hooks/useProjects';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import type { GenerationResult, GeneratedFile, TechStack } from '../../types';
import { cn, copyToClipboard, downloadFile } from '../../lib/utils';
import { PROMPT_EXAMPLES, TECH_STACKS } from '../../constants';
import api from '../../services/api';
import { generateId } from '../../lib/utils';
import toast from 'react-hot-toast';
import { WorkspacePage } from './WorkspacePage';

export const GeneratorPage = () => {
  const { user } = useAuthStore();
  const createProject = useCreateProject();

  const [prompt, setPrompt] = useState('');
  const [selectedStack, setSelectedStack] = useState<TechStack[]>([]);
  const [includeTests, setIncludeTests] = useState(false);
  const [includeDocker, setIncludeDocker] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [activeFile, setActiveFile] = useState<GeneratedFile | null>(null);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showWorkspace, setShowWorkspace] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Voice recognition
  const {
    isListening,
    isSupported: voiceSupported,
    transcript: voiceTranscript,
    toggleListening,
    resetTranscript,
    error: voiceError,
  } = useSpeechRecognition({
    continuous: false,
    language: 'en-US',
    onResult: (text) => {
      setPrompt((prev) => {
        const trimmed = prev.trim();
        return trimmed ? `${trimmed} ${text}` : text;
      });
      resetTranscript();
      toast.success('Voice input added!', { icon: '🎤' });
    },
  });

  useEffect(() => {
    if (voiceError) toast.error(voiceError);
  }, [voiceError]);

  const handleGenerate = async () => {
    if (!prompt.trim()) { toast.error('Please enter a prompt'); return; }
    if (prompt.trim().length < 10) { toast.error('Prompt is too short — be more descriptive'); return; }

    setIsGenerating(true);
    setProgress(0);
    setResult(null);
    setActiveFile(null);
    localStorage.setItem('acg_last_prompt', prompt);

    try {
      const gen = await simulateGeneration(
        { prompt, stack: selectedStack, includeTests, includeDocker, includeDocumentation: true },
        setProgress
      );
      setResult(gen);
      setActiveFile(gen.files[0] ?? null);

      const tokensUsed = Math.floor(prompt.length * 12 + gen.files.length * 200);
      await api.post('/history', {
        id: `hist_${generateId()}`,
        userId: user?.id,
        prompt: prompt.slice(0, 500),
        projectId: null,
        projectTitle: gen.projectTitle,
        generatedAt: new Date().toISOString(),
        status: 'success',
        tokensUsed,
        responseTime: 2500 + gen.files.length * 150,
      });

      toast.success(`Generated ${gen.files.length} files!`);
    } catch {
      toast.error('Generation failed. Please try again.');
      await api.post('/history', {
        id: `hist_${generateId()}`,
        userId: user?.id,
        prompt: prompt.slice(0, 500),
        projectId: null,
        generatedAt: new Date().toISOString(),
        status: 'failed',
        tokensUsed: 0,
        responseTime: 0,
      });
    } finally {
      setIsGenerating(false);
      setProgress(0);
    }
  };

  const handleCopy = async () => {
    if (!activeFile) return;
    await copyToClipboard(activeFile.content);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadFile = () => {
    if (!activeFile) return;
    downloadFile(activeFile.content, activeFile.name);
    toast.success(`Downloaded ${activeFile.name}`);
  };

  const handleDownloadAll = () => {
    if (!result) return;
    const all = result.files.map((f) => `// === ${f.path} ===\n${f.content}`).join('\n\n');
    downloadFile(all, `${result.projectTitle.replace(/\s+/g, '-').toLowerCase()}.txt`);
    toast.success('All files downloaded!');
  };

  const handleSaveProject = async () => {
    if (!result || !user) return;
    try {
      const fileMeta = result.files.map(({ id, name, path, language, size, type }) => ({
        id, name, path, language, size, type, content: '',
      }));
      await createProject.mutateAsync({
        title: result.projectTitle,
        description: result.projectDescription,
        prompt: prompt.slice(0, 500),
        status: 'completed',
        stack: result.techStack,
        files: fileMeta,
        tags: result.techStack.map((s) => s.toLowerCase().replace(/\s+/g, '-')),
      });
      setSaved(true);
      toast.success('Project saved!');
      setTimeout(() => setSaved(false), 3000);
    } catch {
      toast.error('Failed to save project');
    }
  };

  const handleOpenWorkspace = () => {
    if (!result) return;
    setShowWorkspace(true);
  };

  const handleReset = () => {
    setResult(null);
    setActiveFile(null);
    setPrompt('');
    setSelectedStack([]);
    setSaved(false);
    setShowWorkspace(false);
  };

  const toggleStack = (tech: TechStack) => {
    setSelectedStack((prev) =>
      prev.includes(tech) ? prev.filter((t) => t !== tech) : [...prev, tech]
    );
  };

  const langColors: Record<string, string> = {
    typescriptreact: 'text-blue-400', typescript: 'text-blue-400',
    javascriptreact: 'text-yellow-400', javascript: 'text-yellow-400',
    python: 'text-green-400', css: 'text-purple-400',
    json: 'text-orange-400', markdown: 'text-gray-400',
    yaml: 'text-pink-400', plaintext: 'text-gray-400',
  };

  // Show workspace view
  if (showWorkspace && result) {
    return <WorkspacePage result={result} onClose={handleReset} />;
  }

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-1 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          AI Code Generator
        </h1>
        <p className="text-muted-foreground ml-13">
          Describe what you want to build — the AI will generate production-ready code instantly
        </p>
      </div>

      {/* Prompt Card */}
      <Card>
        <CardHeader>
          <CardTitle>Your Prompt</CardTitle>
          <CardDescription>Be specific — mention the framework, features, and style you want</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Example: Build a full-stack e-commerce website with React, TypeScript, Node.js and MongoDB. Include user authentication, product listing with search and filters, shopping cart, Stripe checkout, and an admin panel."
            className="prompt-textarea min-h-[130px]"
            maxLength={2000}
            disabled={isGenerating}
          />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className={prompt.length > 1800 ? 'text-destructive' : ''}>{prompt.length}/2000</span>
            <span>Tip: More detail = better results</span>
          </div>

          {/* Stack selector */}
          <div>
            <p className="text-sm font-medium text-foreground mb-2">
              Tech Stack <span className="text-muted-foreground font-normal">(optional — auto-detected from prompt)</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {(TECH_STACKS as readonly TechStack[]).map((tech) => (
                <button
                  key={tech}
                  onClick={() => toggleStack(tech)}
                  disabled={isGenerating}
                  className={cn(
                    'px-2.5 py-1 rounded-lg text-xs font-medium border transition-all',
                    selectedStack.includes(tech)
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground'
                  )}
                >
                  {tech}
                </button>
              ))}
            </div>
          </div>

          {/* Options */}
          <div className="flex flex-wrap gap-4">
            {[
              { label: 'Include Unit Tests', value: includeTests, set: setIncludeTests },
              { label: 'Include Docker Config', value: includeDocker, set: setIncludeDocker },
            ].map((opt) => (
              <label key={opt.label} className="flex items-center gap-2 cursor-pointer select-none">
                <button
                  type="button"
                  onClick={() => opt.set(!opt.value)}
                  disabled={isGenerating}
                  className={cn(
                    'relative h-5 w-9 rounded-full transition-colors',
                    opt.value ? 'bg-primary' : 'bg-muted'
                  )}
                >
                  <span className={cn(
                    'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform',
                    opt.value ? 'translate-x-4' : 'translate-x-0.5'
                  )} />
                </button>
                <span className="text-sm text-foreground">{opt.label}</span>
              </label>
            ))}
          </div>

          {/* Progress bar */}
          {isGenerating && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Generating code…
                </span>
                <span className="text-primary font-medium">{progress}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-brand-500 to-purple-500 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {progress < 30 ? 'Analysing prompt…' : progress < 60 ? 'Building file structure…' : progress < 90 ? 'Writing code…' : 'Finalising…'}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={handleGenerate} isLoading={isGenerating} size="lg" disabled={!prompt.trim()}>
              <Sparkles className="h-5 w-5" />
              {isGenerating ? 'Generating…' : 'Generate Code'}
            </Button>
            {result && (
              <>
                <Button
                  size="lg"
                  onClick={handleOpenWorkspace}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <Play className="h-4 w-4" />
                  Open Workspace
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
                <Button variant="outline" size="lg" onClick={handleReset}>
                  <RotateCw className="h-4 w-4" />
                  New Prompt
                </Button>
                <Button variant="outline" size="lg" onClick={handleDownloadAll}>
                  <Download className="h-4 w-4" />
                  Download All
                </Button>
                <Button
                  variant={saved ? 'secondary' : 'default'}
                  size="lg"
                  onClick={handleSaveProject}
                  isLoading={createProject.isPending}
                  disabled={saved}
                >
                  {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
                  {saved ? 'Saved!' : 'Save Project'}
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Results — VS Code–style editor */}
      {result && (
        <div className="animate-fade-in rounded-xl border border-border overflow-hidden shadow-lg">
          {/* Editor Top Bar */}
          <div className="flex items-center justify-between bg-[#1e1e1e] px-4 py-2.5 border-b border-[#3e3e3e]">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                <span className="h-3 w-3 rounded-full bg-[#28c840]" />
              </div>
              <div className="flex items-center gap-2 ml-2">
                <FolderOpen className="h-4 w-4 text-brand-400" />
                <span className="text-sm font-medium text-white">{result.projectTitle}</span>
                <span className="text-xs text-[#6e7681] bg-[#2d2d2d] px-2 py-0.5 rounded">
                  {result.files.length} files
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {result.techStack.slice(0, 4).map((t) => (
                <span key={t} className="text-xs text-[#8b949e] bg-[#2d2d2d] px-2 py-0.5 rounded hidden md:inline">
                  {t}
                </span>
              ))}
              <Button size="sm" variant="ghost" onClick={handleDownloadAll}
                className="text-[#8b949e] hover:text-white hover:bg-[#2d2d2d] h-7 px-2 text-xs">
                <Download className="h-3.5 w-3.5 mr-1" /> Download All
              </Button>
              <Button size="sm" variant="ghost" onClick={handleReset}
                className="text-[#8b949e] hover:text-white hover:bg-[#2d2d2d] h-7 px-2 text-xs">
                <RotateCw className="h-3.5 w-3.5 mr-1" /> New
              </Button>
              <Button
                size="sm"
                onClick={handleSaveProject}
                isLoading={createProject.isPending}
                disabled={saved}
                className={cn(
                  'h-7 px-3 text-xs',
                  saved ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-brand-600 hover:bg-brand-700 text-white'
                )}
              >
                {saved ? <Check className="h-3.5 w-3.5 mr-1" /> : <Save className="h-3.5 w-3.5 mr-1" />}
                {saved ? 'Saved!' : 'Save Project'}
              </Button>
            </div>
          </div>

          {/* Tab bar — file tabs */}
          <div className="flex items-end gap-0 bg-[#252526] border-b border-[#3e3e3e] overflow-x-auto scrollbar-hide">
            {result.files.map((file) => (
              <button
                key={file.id}
                onClick={() => setActiveFile(file)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2.5 text-xs font-medium border-r border-[#3e3e3e] whitespace-nowrap transition-colors flex-shrink-0',
                  activeFile?.id === file.id
                    ? 'bg-[#1e1e1e] text-white border-t-2 border-t-brand-500'
                    : 'bg-[#2d2d2d] text-[#8b949e] hover:bg-[#2a2a2a] hover:text-[#cccccc] border-t-2 border-t-transparent'
                )}
              >
                <FileCode2 className={cn('h-3.5 w-3.5 flex-shrink-0', langColors[file.language] || 'text-[#8b949e]')} />
                {file.name}
              </button>
            ))}
          </div>

          {/* Main Editor Area */}
          <div className="flex bg-[#1e1e1e]" style={{ minHeight: '520px' }}>
            {/* File Explorer Sidebar */}
            <div className="w-48 flex-shrink-0 bg-[#252526] border-r border-[#3e3e3e] overflow-y-auto">
              <div className="px-3 py-2 text-[10px] font-semibold text-[#6e7681] uppercase tracking-widest">
                Explorer
              </div>
              <div className="px-2 pb-2">
                <div className="flex items-center gap-1.5 px-2 py-1 text-[11px] text-[#6e7681]">
                  <ChevronRight className="h-3 w-3" />
                  <FolderOpen className="h-3.5 w-3.5 text-yellow-400" />
                  <span className="text-[#cccccc] font-medium truncate">{result.projectTitle.replace(/\s+/g, '-').toLowerCase()}</span>
                </div>
                <div className="ml-3 space-y-0.5 mt-0.5">
                  {result.files.map((file) => (
                    <button
                      key={file.id}
                      onClick={() => setActiveFile(file)}
                      className={cn(
                        'w-full flex items-center gap-1.5 px-2 py-1 rounded text-left text-[11px] transition-colors',
                        activeFile?.id === file.id
                          ? 'bg-[#094771] text-white'
                          : 'text-[#8b949e] hover:bg-[#2a2a2a] hover:text-[#cccccc]'
                      )}
                    >
                      <FileCode2 className={cn('h-3 w-3 flex-shrink-0', langColors[file.language] || 'text-[#8b949e]')} />
                      <span className="truncate">{file.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Code Panel */}
            <div className="flex-1 flex flex-col min-w-0">
              {activeFile ? (
                <>
                  {/* File path breadcrumb */}
                  <div className="flex items-center justify-between px-4 py-1.5 bg-[#1e1e1e] border-b border-[#3e3e3e]">
                    <div className="flex items-center gap-2 text-xs text-[#8b949e] min-w-0">
                      <Code2 className={cn('h-3.5 w-3.5 flex-shrink-0', langColors[activeFile.language] || 'text-[#8b949e]')} />
                      <span className="text-[#cccccc] font-medium">{activeFile.name}</span>
                      <span className="text-[#555]">›</span>
                      <span className="truncate opacity-60">{activeFile.path}</span>
                      <span className="ml-2 bg-[#2d2d2d] px-1.5 py-0.5 rounded text-[10px] capitalize text-[#8b949e]">
                        {activeFile.type}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        onClick={handleCopy}
                        className="flex items-center gap-1 px-2 py-1 rounded text-xs text-[#8b949e] hover:text-white hover:bg-[#2d2d2d] transition-colors"
                      >
                        {copied
                          ? <><Check className="h-3.5 w-3.5 text-emerald-400" /><span className="text-emerald-400">Copied!</span></>
                          : <><Copy className="h-3.5 w-3.5" /><span>Copy</span></>
                        }
                      </button>
                      <button
                        onClick={handleDownloadFile}
                        className="flex items-center gap-1 px-2 py-1 rounded text-xs text-[#8b949e] hover:text-white hover:bg-[#2d2d2d] transition-colors"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>

                  {/* Code with line numbers */}
                  <div className="flex-1 overflow-auto" style={{ maxHeight: '480px' }}>
                    <table className="w-full border-collapse" style={{ fontFamily: "'JetBrains Mono', 'Fira Code', monospace", fontSize: '13px', lineHeight: '1.6' }}>
                      <tbody>
                        {activeFile.content.split('\n').map((line, i) => (
                          <tr key={i} className="hover:bg-[#ffffff0a] group">
                            <td
                              className="select-none text-right pr-4 pl-4 text-[#4e4e4e] group-hover:text-[#6e7681] w-12 align-top"
                              style={{ minWidth: '3rem', userSelect: 'none' }}
                            >
                              {i + 1}
                            </td>
                            <td className="pr-6 align-top whitespace-pre text-[#e6edf3]">
                              {line || '\u00A0'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Status bar */}
                  <div className="flex items-center justify-between px-4 py-1 bg-[#007acc] text-white text-[10px]">
                    <div className="flex items-center gap-4">
                      <span>{activeFile.language}</span>
                      <span>{activeFile.content.split('\n').length} lines</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span>{(activeFile.size / 1024).toFixed(1)} KB</span>
                      <span>UTF-8</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                  <FileCode2 className="h-14 w-14 text-[#3e3e3e] mb-4" />
                  <p className="text-[#6e7681] text-sm font-medium">Select a file from the explorer</p>
                  <p className="text-[#4e4e4e] text-xs mt-1">Click any file on the left to view its code</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Example Prompts */}
      {!result && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              <CardTitle>Example Prompts</CardTitle>
            </div>
            <CardDescription>Click any example to use it as your prompt</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {PROMPT_EXAMPLES.map((example, i) => (
                <button
                  key={i}
                  onClick={() => { setPrompt(example); textareaRef.current?.focus(); }}
                  className="text-left p-3.5 rounded-xl border border-border hover:border-primary/50 hover:bg-accent transition-all group"
                >
                  <p className="text-sm text-foreground group-hover:text-primary transition-colors line-clamp-2">
                    {example}
                  </p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default GeneratorPage;