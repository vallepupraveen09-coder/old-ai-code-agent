import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Sparkles, Send, Image, FileText, Layers, ChevronDown, ChevronUp,
  Bot, User, Copy, Check, RefreshCw, Code2, FolderOpen, Zap,
  Globe, Database, Lock, Smartphone, Monitor, Tablet, Server,
  Container, Cpu, Cloud, Shield, Wifi, FileCode, Layout, Palette,
  Box, Link, Mail, ShoppingCart, CreditCard, MessageCircle, Users,
  Calendar, BarChart3, Search, Settings, MoreVertical, X, Plus,
  Trash2, Edit2, Move, Download, Share2, Play, Eye, Terminal,
  Trash, PlusCircle,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Button } from '../../components/ui/Button';
import { useAuthStore } from '../../store/authStore';
import { cn, copyToClipboard } from '../../lib/utils';
import { LOCAL_STORAGE_KEYS } from '../../constants';
import toast from 'react-hot-toast';
import { WorkspacePage } from './WorkspacePage';
import { simulateGeneration } from '../../services/generatorService';
import { useGenerationPersistence } from '../../hooks/useGenerationPersistence';
import type { GenerationResult, GeneratedFile, TechStack } from '../../types';

// Suggestion chips for quick prompts
const SUGGESTION_CHIPS = [
  { icon: ShoppingCart, label: 'Netflix Clone', prompt: 'Build a Netflix clone with React, TypeScript, and Tailwind CSS. Include video player, user authentication, and personalized recommendations.' },
  { icon: ShoppingCart, label: 'E-Commerce', prompt: 'Create a full-stack e-commerce store with React, Node.js, and MongoDB. Include product catalog, shopping cart, Stripe checkout, and admin dashboard.' },
  { icon: Users, label: 'CRM Dashboard', prompt: 'Build a CRM dashboard with React and Tailwind. Include customer management, sales tracking, analytics charts, and team collaboration features.' },
  { icon: MessageCircle, label: 'ChatGPT Clone', prompt: 'Create a ChatGPT-like AI chatbot interface with React. Include conversation history, markdown support, and streaming responses.' },
  { icon: Calendar, label: 'Project Management', prompt: 'Build a project management app with React and Node.js. Include tasks, sprints, team members, and Gantt charts.' },
  { icon: BarChart3, label: 'Analytics Dashboard', prompt: 'Create an analytics dashboard with charts and data visualization using React, Recharts, and Tailwind CSS.' },
  { icon: Globe, label: 'Portfolio Website', prompt: 'Build a personal portfolio website with React, Framer Motion animations, and Tailwind CSS. Include dark mode and responsive design.' },
  { icon: ShoppingCart, label: 'Food Delivery', prompt: 'Create a food delivery app with React Native and Firebase. Include restaurant listing, cart, and order tracking.' },
];

// Tech stack categories
const TECH_STACK_CATEGORIES = {
  frontend: {
    label: 'Frontend',
    icon: Globe,
    items: ['React', 'Next.js', 'Vue.js', 'Angular', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'Shadcn', 'Material UI'],
  },
  backend: {
    label: 'Backend',
    icon: Server,
    items: ['Node.js', 'Express', 'NestJS', 'Python', 'FastAPI', 'Django', 'Go', 'Rust'],
  },
  database: {
    label: 'Database',
    icon: Database,
    items: ['MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Firebase', 'Supabase', 'Prisma'],
  },
  auth: {
    label: 'Authentication',
    icon: Lock,
    items: ['JWT', 'Clerk', 'Auth0', 'Firebase Auth', 'NextAuth'],
  },
  api: {
    label: 'API & Real-time',
    icon: Link,
    items: ['REST API', 'GraphQL', 'Socket.io', 'WebSocket'],
  },
  devops: {
    label: 'DevOps & Cloud',
    icon: Cloud,
    items: ['Docker', 'AWS', 'Vercel', 'Netlify', 'CI/CD', 'GitHub Actions'],
  },
};

// Project types
const PROJECT_TYPES = [
  { icon: Monitor, label: 'Web App', value: 'web' },
  { icon: Smartphone, label: 'Mobile App', value: 'mobile' },
  { icon: Container, label: 'Chrome Extension', value: 'extension' },
  { icon: Server, label: 'API Only', value: 'api' },
];

// Chat message interface
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

// Stored chat session
interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: Date;
}

// Generation stage for progress
const GENERATION_STAGES = [
  { key: 'analyzing', label: 'Analyzing your request...', icon: Search },
  { key: 'planning', label: 'Creating project plan...', icon: Layout },
  { key: 'architecture', label: 'Designing architecture...', icon: Layers },
  { key: 'components', label: 'Generating components...', icon: Box },
  { key: 'backend', label: 'Building backend...', icon: Server },
  { key: 'database', label: 'Setting up database...', icon: Database },
  { key: 'finishing', label: 'Finalizing...', icon: Sparkles },
];

export const GeneratorPage = () => {
  const { user } = useAuthStore();
  const persistGeneration = useGenerationPersistence();

  // Chat state
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hi! I'm your AI development assistant. Describe what you want to build, and I'll generate a complete, production-ready application for you. You can also use the suggestion chips below or upload a screenshot of your desired UI.",
      timestamp: new Date(),
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load saved sessions on mount
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEYS.CHAT_SESSIONS);
    if (saved) {
      try {
        const sessions = JSON.parse(saved);
        setChatSessions(sessions);
      } catch {}
    }
  }, []);

  // Save sessions when they change
  const saveSessions = useCallback((sessions: ChatSession[]) => {
    localStorage.setItem(LOCAL_STORAGE_KEYS.CHAT_SESSIONS, JSON.stringify(sessions));
    setChatSessions(sessions);
  }, []);

  // Auto-scroll chat when new messages arrive
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chatMessages, isStreaming]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [chatInput]);

  // Create new chat session
  const createNewSession = useCallback(() => {
    const newSession: ChatSession = {
      id: `session_${Date.now()}`,
      title: 'New Conversation',
      messages: [{
        id: Date.now().toString(),
        role: 'assistant',
        content: "Hi! I'm your AI development assistant. Describe what you want to build, and I'll generate a complete, production-ready application for you.",
        timestamp: new Date(),
      }],
      createdAt: new Date(),
    };
    const updatedSessions = [newSession, ...chatSessions];
    saveSessions(updatedSessions);
    setCurrentSessionId(newSession.id);
    setChatMessages(newSession.messages);
  }, [chatSessions, saveSessions]);

  // Load a chat session
  const loadSession = useCallback((session: ChatSession) => {
    setCurrentSessionId(session.id);
    setChatMessages(session.messages);
  }, []);

  // Delete a chat session
  const deleteSession = useCallback((sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = chatSessions.filter(s => s.id !== sessionId);
    saveSessions(updated);
    if (currentSessionId === sessionId) {
      if (updated.length > 0) {
        loadSession(updated[0]);
      } else {
        setCurrentSessionId(null);
        setChatMessages([{
          id: '1',
          role: 'assistant',
          content: "Hi! I'm your AI development assistant. Describe what you want to build, and I'll generate a complete, production-ready application for you.",
          timestamp: new Date(),
        }]);
      }
    }
  }, [chatSessions, currentSessionId, saveSessions, loadSession]);

  // Copy message content
  const handleCopyMessage = useCallback(async (content: string, messageId: string) => {
    await copyToClipboard(content);
    setCopiedMessageId(messageId);
    setTimeout(() => setCopiedMessageId(null), 2000);
  }, []);

  // Clear current chat
  const handleClearChat = useCallback(() => {
    const clearedMessages: ChatMessage[] = [{
      id: Date.now().toString(),
      role: 'assistant',
      content: "Hi! I'm your AI development assistant. Describe what you want to build, and I'll generate a complete, production-ready application for you.",
      timestamp: new Date(),
    }];
    setChatMessages(clearedMessages);
    if (currentSessionId) {
      const updated = chatSessions.map(s =>
        s.id === currentSessionId ? { ...s, messages: clearedMessages, title: 'New Conversation' } : s
      );
      saveSessions(updated);
    }
  }, [currentSessionId, chatSessions, saveSessions]);

  // Handle chat submission with streaming
  const [projectPrompt, setProjectPrompt] = useState('');
  const [selectedStack, setSelectedStack] = useState<TechStack[]>([]);
  const [projectType, setProjectType] = useState<string>('web');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStage, setGenerationStage] = useState(0);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [showWorkspace, setShowWorkspace] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [savedProjectId, setSavedProjectId] = useState<string | null>(null);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // Handle chat submission with streaming
  const handleChatSubmit = useCallback(async () => {
    if (!chatInput.trim() || isChatLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: chatInput,
      timestamp: new Date(),
    };

    const newMessages = [...chatMessages, userMessage];
    setChatMessages(newMessages);
    setChatInput('');
    setIsChatLoading(true);

    // Create streaming assistant message
    const streamingMessage: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isStreaming: true,
    };
    setChatMessages(prev => [...prev, streamingMessage]);

    // Update session with user message
    if (currentSessionId) {
      const updated = chatSessions.map(s =>
        s.id === currentSessionId ? { ...s, messages: newMessages } : s
      );
      saveSessions(updated);
    }

    // Simulate streaming response
    const responses = [
      "I've analyzed your request. That's an interesting project idea! ",
      "Based on your description, I recommend using a modern tech stack with React, TypeScript, and Tailwind CSS for the frontend. ",
      "For the backend, Node.js with Express would work well, and you can use MongoDB or PostgreSQL for the database depending on your data needs. ",
      "Would you like me to generate a complete project structure with all the necessary files? Just click the 'Generate Project' button on the right panel to get started!"
    ];

    let currentText = '';
    setIsStreaming(true);

    for (const response of responses) {
      for (const char of response) {
        await new Promise(resolve => setTimeout(resolve, 15 + Math.random() * 25));
        currentText += char;
        setChatMessages(prev => prev.map(m =>
          m.id === streamingMessage.id ? { ...m, content: currentText } : m
        ));
      }
      await new Promise(resolve => setTimeout(resolve, 200));
    }

    // Finalize streaming message
    const finalMessage: ChatMessage = {
      id: streamingMessage.id,
      role: 'assistant',
      content: currentText,
      timestamp: new Date(),
      isStreaming: false,
    };

    setChatMessages(prev => prev.map(m => m.id === streamingMessage.id ? finalMessage : m));
    setIsStreaming(false);
    setIsChatLoading(false);

    // Update session with all messages
    const finalMessages = [...newMessages, finalMessage];
    if (currentSessionId) {
      const updated = chatSessions.map(s =>
        s.id === currentSessionId
          ? { ...s, messages: finalMessages, title: chatInput.slice(0, 30) + (chatInput.length > 30 ? '...' : '') }
          : s
      );
      saveSessions(updated);
    } else {
      // Create new session if none exists
      const newSession: ChatSession = {
        id: `session_${Date.now()}`,
        title: chatInput.slice(0, 30) + (chatInput.length > 30 ? '...' : ''),
        messages: finalMessages,
        createdAt: new Date(),
      };
      const updated = [newSession, ...chatSessions];
      saveSessions(updated);
      setCurrentSessionId(newSession.id);
    }
  }, [chatInput, isChatLoading, chatMessages, currentSessionId, chatSessions, saveSessions]);

  // Toggle tech stack item
  const toggleStackItem = (item: string) => {
    setSelectedStack(prev =>
      prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]
    );
  };

  // Handle suggestion chip click
  const handleSuggestionClick = (prompt: string) => {
    setProjectPrompt(prompt);
    setChatInput(prompt);
  };

  // Generate project
  const handleGenerate = async () => {
    if (!projectPrompt.trim()) {
      toast.error('Please describe your project first');
      return;
    }

    if (projectPrompt.trim().length < 10) {
      toast.error('Please provide more details about your project');
      return;
    }

    setIsGenerating(true);
    setGenerationStage(0);
    setProgress(0);
    const genStartTime = Date.now();

    // Add user message to chat
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: projectPrompt,
      timestamp: new Date(),
    };
    setChatMessages(prev => [...prev, userMessage]);

    try {
      // Simulate generation stages
      for (let i = 0; i < GENERATION_STAGES.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 400));
        setGenerationStage(i);
        setProgress(Math.round(((i + 1) / GENERATION_STAGES.length) * 100));
      }

      // Generate the project
      const gen = await simulateGeneration(
        { prompt: projectPrompt, stack: selectedStack, includeTests: false, includeDocker: false, includeDocumentation: true },
        () => {}
      );

      setResult(gen);

      // ── PERSIST TO BACKEND ──────────────────────────────────────────
      // Save project + history entry, invalidate all caches
      persistGeneration.mutate({
        result: gen,
        prompt: projectPrompt,
        stack: selectedStack,
        responseTimeMs: Date.now() - genStartTime,
      }, {
        onSuccess: (savedProject) => {
          // Store the backend project id so WorkspacePage can PATCH it on edits
          setSavedProjectId(savedProject.id);
        },
      });
      // ────────────────────────────────────────────────────────────────

      // Show warnings if any
      if (gen.warnings && gen.warnings.length > 0) {
        gen.warnings.forEach(warning => {
          toast(warning, { icon: '⚠️', duration: 4000 });
        });
      }

      // Add success message to chat
      const successMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `✅ Successfully generated "${gen.projectTitle}" with ${gen.files.length} files! The project has been saved and appears in your Projects and History pages.`,
        timestamp: new Date(),
      };
      setChatMessages(prev => [...prev, successMessage]);

      toast.success(`Generated ${gen.files.length} files — saved to Projects!`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Generation failed. Please try again.';
      toast.error(errorMessage);
      
      // Add error message to chat
      const errorChatMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `❌ Generation failed: ${errorMessage}. Please try again or adjust your prompt.`,
        timestamp: new Date(),
      };
      setChatMessages(prev => [...prev, errorChatMessage]);
    } finally {
      setIsGenerating(false);
      setGenerationStage(0);
      setProgress(0);
    }
  };

  // Copy to clipboard
  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  // Reset for new project
  const handleReset = () => {
    setResult(null);
    setShowWorkspace(false);
    setSavedProjectId(null);
    setProjectPrompt('');
    setSelectedStack([]);
    setChatMessages(prev => [
      {
        id: '1',
        role: 'assistant',
        content: "Hi! I'm your AI development assistant. Describe what you want to build, and I'll generate a complete, production-ready application for you.",
        timestamp: new Date(),
      },
    ]);
  };

  // Open workspace
  const handleOpenWorkspace = () => {
    if (!result) return;
    setShowWorkspace(true);
  };

  // Show workspace view if active
  if (showWorkspace && result) {
    return <WorkspacePage result={result} onClose={handleReset} projectId={savedProjectId ?? undefined} />;
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex gap-4 p-4 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Left Panel - AI Chat (35%) */}
      <div className="w-[35%] min-w-[350px] flex bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 shadow-2xl overflow-hidden">
        {/* Chat History Sidebar */}
        <div className="w-16 flex-shrink-0 border-r border-slate-700/50 bg-slate-800/20 flex flex-col items-center py-3">
          <button
            onClick={createNewSession}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/20 transition-all hover:scale-105"
            title="New Chat"
          >
            <PlusCircle className="w-5 h-5 text-white" />
          </button>
          <div className="w-8 h-px bg-slate-700/50 my-3" />
          <div className="flex-1 overflow-y-auto w-full space-y-1 px-2 scrollbar-thin scrollbar-thumb-transparent">
            {chatSessions.slice(0, 10).map((session) => (
              <button
                key={session.id}
                onClick={() => loadSession(session)}
                className={cn(
                  'w-full aspect-square rounded-lg flex items-center justify-center transition-all relative group',
                  currentSessionId === session.id
                    ? 'bg-slate-700/50 text-blue-400'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/50'
                )}
                title={session.title}
              >
                <MessageCircle className="w-5 h-5" />
                {currentSessionId === session.id && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 bg-blue-400 rounded-r" />
                )}
                <button
                  onClick={(e) => deleteSession(session.id, e)}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full items-center justify-center hidden group-hover:flex transition-all"
                  title="Delete"
                >
                  <Trash className="w-3 h-3 text-white" />
                </button>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Main Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Chat Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50 bg-slate-800/20">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-900" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">AI Assistant</h2>
                <p className="text-xs text-slate-400">
                  {isStreaming ? (
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                      Streaming...
                    </span>
                  ) : (
                    'Online'
                  )}
                </p>
              </div>
            </div>
            <button
              onClick={handleClearChat}
              className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors text-slate-400 hover:text-white"
              title="Clear Chat"
            >
              <Trash className="w-4 h-4" />
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-transparent">
            {chatMessages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex gap-3 animate-fade-in',
                  message.role === 'user' && 'flex-row-reverse'
                )}
              >
                {/* Avatar */}
                <div
                  className={cn(
                    'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                    message.role === 'assistant'
                      ? 'bg-gradient-to-br from-blue-500 to-cyan-400'
                      : 'bg-slate-700'
                  )}
                >
                  {message.role === 'assistant' ? (
                    <Bot className="w-4 h-4 text-white" />
                  ) : (
                    <User className="w-4 h-4 text-slate-300" />
                  )}
                </div>

                {/* Message Content */}
                <div className="relative group">
                  <div
                    className={cn(
                      'max-w-[85%] rounded-2xl px-4 py-3 text-sm',
                      message.role === 'assistant'
                        ? 'bg-slate-800/80 text-slate-200 rounded-tl-sm prose prose-invert prose-sm max-w-none'
                        : 'bg-blue-600 text-white rounded-tr-sm'
                    )}
                  >
                    {message.role === 'assistant' ? (
                      <ReactMarkdown
                        components={{
                          code: ({ className, children }) => {
                            const isInline = !className;
                            return (
                              <code className={cn(isInline ? 'bg-slate-700 px-1.5 py-0.5 rounded text-xs' : 'block bg-slate-900 p-3 rounded-lg text-xs overflow-x-auto my-2', className)}>
                                {children}
                              </code>
                            );
                          },
                          pre: ({ children }) => <pre className="overflow-x-auto">{children}</pre>,
                          ul: ({ children }) => <ul className="list-disc list-inside space-y-1">{children}</ul>,
                          ol: ({ children }) => <ol className="list-decimal list-inside space-y-1">{children}</ol>,
                          li: ({ children }) => <li className="pl-1">{children}</li>,
                          strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
                          em: ({ children }) => <em className="italic">{children}</em>,
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    ) : (
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    )}
                  </div>

                  {/* Copy button */}
                  <button
                    onClick={() => handleCopyMessage(message.content, message.id)}
                    className="absolute -right-8 top-0 opacity-0 group-hover:opacity-100 transition-all p-1.5 hover:bg-slate-700/50 rounded-lg"
                    title="Copy"
                  >
                    {copiedMessageId === message.id ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4 text-slate-400" />
                    )}
                  </button>

                  {/* Timestamp */}
                  <p className={cn(
                    'text-[10px] mt-1 opacity-50',
                    message.role === 'user' ? 'text-right' : 'text-left'
                  )}>
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {message.isStreaming && <span className="ml-2 text-blue-400">streaming...</span>}
                  </p>
                </div>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Input */}
          <div className="p-4 border-t border-slate-700/50 bg-slate-800/10">
            <div className="relative">
              <textarea
                ref={textareaRef}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleChatSubmit();
                  }
                }}
                placeholder="Ask me anything about your project..."
                className="w-full bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 pr-12 text-sm text-white placeholder-slate-500 resize-none focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all"
                rows={1}
              />
              <button
                onClick={handleChatSubmit}
                disabled={!chatInput.trim() || isChatLoading}
                className="absolute right-2 bottom-2 p-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-600 disabled:opacity-50 rounded-lg transition-colors"
              >
                <Send className="w-4 h-4 text-white" />
              </button>
            </div>
            <p className="text-[10px] text-slate-500 mt-2 text-center">
              Press Enter to send, Shift+Enter for new line
            </p>
          </div>

          {/* Suggestion Chips */}
          {chatMessages.length <= 2 && (
            <div className="px-4 pb-4">
              <p className="text-[10px] text-slate-500 uppercase tracking-wider mb-2">Quick Prompts</p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTION_CHIPS.slice(0, 4).map((chip) => (
                  <button
                    key={chip.label}
                    onClick={() => handleSuggestionClick(chip.prompt)}
                    className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700/50 rounded-lg text-xs text-slate-300 transition-all hover:text-white"
                  >
                    <chip.icon className="w-3.5 h-3.5" />
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Panel - Project Generator (65%) */}
      <div className="flex-1 flex flex-col bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-700/50 shadow-2xl overflow-hidden">
        {/* Generator Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700/50 bg-slate-800/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Project Generator</h2>
              <p className="text-xs text-slate-400">Describe your dream project</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors text-slate-400 hover:text-white">
              <Image className="w-4 h-4" />
            </button>
            <button className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors text-slate-400 hover:text-white">
              <FileText className="w-4 h-4" />
            </button>
            <button className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors text-slate-400 hover:text-white">
              <Layers className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Generator Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-600 scrollbar-track-transparent">
          {/* Project Description */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-300">Describe your project</label>
            <textarea
              value={projectPrompt}
              onChange={(e) => setProjectPrompt(e.target.value)}
              placeholder="Describe your application in detail. Include features, design style, authentication, database, APIs and deployment..."
              className="w-full h-32 bg-slate-800/50 border border-slate-600/50 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 resize-none focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-all"
            />
            <div className="flex justify-end">
              <span className={cn(
                'text-xs',
                projectPrompt.length > 1500 ? 'text-red-400' : 'text-slate-500'
              )}>
                {projectPrompt.length}/2000 characters
              </span>
            </div>
          </div>

          {/* Project Type */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-300">Project Type</label>
            <div className="flex gap-2">
              {PROJECT_TYPES.map((type) => (
                <button
                  key={type.value}
                  onClick={() => setProjectType(type.value)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all',
                    projectType === type.value
                      ? 'bg-blue-600/20 border-blue-500/50 text-blue-400'
                      : 'bg-slate-800/50 border-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-700/50'
                  )}
                >
                  <type.icon className="w-4 h-4" />
                  <span className="text-xs">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tech Stack */}
          <div className="space-y-3">
            <label className="text-xs font-medium text-slate-300">Tech Stack</label>
            <div className="space-y-4">
              {Object.entries(TECH_STACK_CATEGORIES).map(([key, category]) => (
                <div key={key} className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <category.icon className="w-3.5 h-3.5" />
                    {category.label}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {category.items.map((item) => (
                      <button
                        key={item}
                        onClick={() => toggleStackItem(item)}
                        className={cn(
                          'px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
                          selectedStack.includes(item)
                            ? 'bg-blue-600/20 border-blue-500/50 text-blue-400'
                            : 'bg-slate-800/50 border-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-700/50'
                        )}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Advanced Options */}
          <div className="space-y-2">
            <button
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="flex items-center gap-2 text-xs text-slate-400 hover:text-white transition-colors"
            >
              <Settings className="w-4 h-4" />
              Advanced Options
              {showAdvanced ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            {showAdvanced && (
              <div className="p-4 bg-slate-800/30 rounded-xl border border-slate-700/50 space-y-3 animate-fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300">Include Unit Tests</span>
                  <button
                    onClick={() => {}}
                    className="w-10 h-5 rounded-full bg-slate-700 relative transition-colors"
                  >
                    <div className="absolute left-0.5 top-0.5 w-4 h-4 rounded-full bg-slate-400 transition-transform" />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300">Include Docker Config</span>
                  <button
                    onClick={() => {}}
                    className="w-10 h-5 rounded-full bg-blue-600 relative transition-colors"
                  >
                    <div className="absolute left-0.5 top-0.5 w-4 h-4 rounded-full bg-white transition-transform translate-x-5" />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300">Generate API Documentation</span>
                  <button
                    onClick={() => {}}
                    className="w-10 h-5 rounded-full bg-blue-600 relative transition-colors"
                  >
                    <div className="absolute left-0.5 top-0.5 w-4 h-4 rounded-full bg-white transition-transform translate-x-5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Generation Progress */}
          {isGenerating && (
            <div className="space-y-3 p-4 bg-slate-800/30 rounded-xl border border-slate-700/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-blue-400 animate-spin" />
                  <span className="text-xs text-blue-400">
                    {GENERATION_STAGES[generationStage]?.label}
                  </span>
                </div>
                <span className="text-xs text-slate-400">{progress}%</span>
              </div>
              <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex gap-1">
                {GENERATION_STAGES.map((stage, index) => (
                  <div
                    key={stage.key}
                    className={cn(
                      'h-1 flex-1 rounded-full transition-colors',
                      index < generationStage ? 'bg-emerald-500' :
                      index === generationStage ? 'bg-blue-500' : 'bg-slate-700'
                    )}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Result Preview */}
          {result && (
            <div className="space-y-3 animate-fade-in">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-300">Generated Project</label>
                <span className="text-xs text-emerald-400">{result.files.length} files • {result.techStack.slice(0, 3).join(', ')}</span>
              </div>
              <div className="p-4 bg-slate-800/30 rounded-xl border border-slate-700/50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FolderOpen className="w-4 h-4 text-yellow-400" />
                    <span className="text-sm text-white font-medium">{result.projectTitle}</span>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={handleOpenWorkspace}
                      className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs rounded-lg transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Open
                    </button>
                    <button
                      onClick={handleReset}
                      className="flex items-center gap-1 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-300 text-xs rounded-lg transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      New
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {result.files.slice(0, 6).map((file) => (
                    <div
                      key={file.id}
                      className="group flex items-center gap-1.5 px-2 py-1 bg-slate-800 rounded-lg text-xs text-slate-400"
                    >
                      <FileCode className="w-3 h-3" />
                      {file.name}
                      <button
                        onClick={() => handleCopy(file.content, file.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        {copied === file.id ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  ))}
                  {result.files.length > 6 && (
                    <span className="px-2 py-1 text-xs text-slate-500">
                      +{result.files.length - 6} more
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Generate Button */}
        <div className="p-4 border-t border-slate-700/50 bg-slate-800/20">
          <button
            onClick={handleGenerate}
            disabled={!projectPrompt.trim() || isGenerating}
            className={cn(
              'w-full relative overflow-hidden rounded-xl py-4 font-medium text-white transition-all',
              !projectPrompt.trim() || isGenerating
                ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 shadow-lg shadow-blue-500/25'
            )}
          >
            <div className="relative flex items-center justify-center gap-2">
              {isGenerating ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Generating Project...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Project
                </>
              )}
            </div>
            {/* Glow effect */}
            {!isGenerating && projectPrompt.trim() && (
              <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-blue-400 to-cyan-300 opacity-0 hover:opacity-10 transition-opacity" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GeneratorPage;