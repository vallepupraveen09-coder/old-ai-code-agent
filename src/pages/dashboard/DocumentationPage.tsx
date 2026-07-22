import { useState } from 'react';
import { FileText, ChevronRight, ChevronDown, ExternalLink, Copy, Check, Search } from 'lucide-react';
import { Card, CardContent } from '../../components/ui/Card';
import { copyToClipboard } from '../../lib/utils';
import toast from 'react-hot-toast';

interface DocSection { id: string; title: string; content: React.ReactNode; }

const CodeBlock = ({ code, lang = 'bash' }: { code: string; lang?: string }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    await copyToClipboard(code);
    setCopied(true);
    toast.success('Copied!');
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="relative mt-3 mb-4 rounded-xl overflow-hidden border border-[#3e3e3e]">
      <div className="flex items-center justify-between px-4 py-2 bg-[#1e1e1e] border-b border-[#3e3e3e]">
        <span className="text-xs text-[#8b949e] font-mono">{lang}</span>
        <button onClick={handleCopy} className="flex items-center gap-1 text-xs text-[#8b949e] hover:text-white transition-colors">
          {copied ? <><Check className="h-3.5 w-3.5 text-emerald-400" />Copied</> : <><Copy className="h-3.5 w-3.5" />Copy</>}
        </button>
      </div>
      <pre className="bg-[#0d1117] p-4 overflow-x-auto text-xs text-[#e6edf3] font-mono leading-relaxed">{code}</pre>
    </div>
  );
};

const docs: DocSection[] = [
  {
    id: 'getting-started', title: '🚀 Getting Started',
    content: (
      <div className="space-y-4 text-sm text-foreground leading-relaxed">
        <p>AI Code Generator is an enterprise-grade SaaS platform that turns natural language prompts into production-ready code. Follow the steps below to get started.</p>
        <h4 className="font-semibold text-base mt-4">Prerequisites</h4>
        <ul className="list-disc ml-5 space-y-1 text-muted-foreground">
          <li>Node.js v18 or higher</li>
          <li>npm v9 or higher</li>
          <li>Git installed</li>
          <li>Modern browser (Chrome, Firefox, Edge)</li>
        </ul>
        <h4 className="font-semibold text-base mt-4">Installation</h4>
        <CodeBlock code={`git clone <repository-url>\ncd ai-code-generator\nnpm install`} lang="bash" />
        <h4 className="font-semibold text-base mt-4">Start Development Server</h4>
        <CodeBlock code={`npm run dev\n\n# Frontend: http://localhost:5173\n# API:      http://localhost:3001`} lang="bash" />
      </div>
    ),
  },
  {
    id: 'authentication', title: '🔐 Authentication',
    content: (
      <div className="space-y-4 text-sm text-foreground leading-relaxed">
        <p>The platform uses session-based authentication with localStorage persistence.</p>
        <h4 className="font-semibold text-base">User Login</h4>
        <CodeBlock code={`POST /users?username=johndeveloper\n\n// Response\n{\n  "id": "user_1",\n  "fullName": "John Developer",\n  "email": "john@example.com",\n  "role": "user"\n}`} lang="json" />
        <h4 className="font-semibold text-base">Demo Credentials</h4>
        <div className="grid grid-cols-2 gap-4">
          {[
            { role: 'User', user: 'johndeveloper', pass: 'any password', color: 'border-brand-500/30 bg-brand-500/5' },
            { role: 'Admin', user: 'admin', pass: 'admin123', color: 'border-red-500/30 bg-red-500/5' },
          ].map((c) => (
            <div key={c.role} className={`p-4 rounded-xl border ${c.color}`}>
              <p className="font-semibold text-foreground mb-2">{c.role}</p>
              <p className="text-xs text-muted-foreground">Username: <code className="text-foreground">{c.user}</code></p>
              <p className="text-xs text-muted-foreground">Password: <code className="text-foreground">{c.pass}</code></p>
            </div>
          ))}
        </div>
        <h4 className="font-semibold text-base mt-2">Protected Routes</h4>
        <p className="text-muted-foreground">All <code>/dashboard/*</code> routes require user authentication. All <code>/admin/*</code> routes require admin authentication. Unauthenticated users are redirected to the login page.</p>
      </div>
    ),
  },
  {
    id: 'ai-generator', title: '🤖 AI Code Generator',
    content: (
      <div className="space-y-4 text-sm text-foreground leading-relaxed">
        <p>The AI Generator is the core feature. Enter a natural language prompt and the AI generates a complete project with multiple files.</p>
        <h4 className="font-semibold text-base">How to Use</h4>
        <ol className="list-decimal ml-5 space-y-2 text-muted-foreground">
          <li>Navigate to <strong className="text-foreground">AI Generator</strong> from the sidebar</li>
          <li>Type a detailed description of what you want to build</li>
          <li>Optionally select a tech stack and enable Tests/Docker</li>
          <li>Click <strong className="text-foreground">Generate Code</strong></li>
          <li>Browse generated files in the VS Code–style editor</li>
          <li>Copy, Download, or Save the project</li>
        </ol>
        <h4 className="font-semibold text-base mt-2">Prompt Tips</h4>
        <div className="space-y-2">
          {[
            { label: '✅ Good', text: '"Build a full-stack e-commerce site with React, Node.js, MongoDB, JWT auth, product listing, cart, and Stripe checkout"', color: 'border-emerald-500/30 bg-emerald-500/5' },
            { label: '❌ Too vague', text: '"Build an app"', color: 'border-red-500/30 bg-red-500/5' },
          ].map((ex) => (
            <div key={ex.label} className={`p-3 rounded-lg border ${ex.color}`}>
              <p className="text-xs font-semibold mb-1">{ex.label}</p>
              <p className="text-xs text-muted-foreground italic">{ex.text}</p>
            </div>
          ))}
        </div>
        <h4 className="font-semibold text-base mt-2">Supported Technologies</h4>
        <div className="flex flex-wrap gap-2">
          {['React','TypeScript','Node.js','Express.js','MongoDB','PostgreSQL','Python','Django','Tailwind CSS','JWT Auth','Docker','GraphQL'].map((t) => (
            <span key={t} className="badge badge-default text-xs">{t}</span>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'api-reference', title: '📡 API Reference',
    content: (
      <div className="space-y-4 text-sm text-foreground leading-relaxed">
        <p>The backend is powered by JSON Server running on port <code>3001</code>. All standard REST operations are supported.</p>
        <h4 className="font-semibold text-base">Base URL</h4>
        <CodeBlock code="http://localhost:3001" lang="url" />
        <h4 className="font-semibold text-base">Available Endpoints</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-border">
                {['Method','Endpoint','Description'].map((h) => (
                  <th key={h} className="text-left py-2 px-3 text-muted-foreground font-semibold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {[
                ['GET','  /users','Get all users'],
                ['POST','/users','Create user (register)'],
                ['PATCH','/users/:id','Update user'],
                ['GET','/admins','Get all admins'],
                ['GET','/projects','Get all projects'],
                ['POST','/projects','Create project'],
                ['PATCH','/projects/:id','Update project'],
                ['DELETE','/projects/:id','Delete project'],
                ['GET','/history','Get generation history'],
                ['POST','/history','Add history entry'],
                ['GET','/notifications','Get notifications'],
                ['GET','/templates','Get templates'],
              ].map(([method, endpoint, desc]) => (
                <tr key={endpoint} className="hover:bg-accent/50">
                  <td className="py-2 px-3">
                    <span className={`badge text-xs font-mono ${method==='GET'?'badge-success':method==='POST'?'badge-default':method==='PATCH'?'badge-warning':'badge-danger'}`}>{method}</span>
                  </td>
                  <td className="py-2 px-3 font-mono text-foreground">{endpoint}</td>
                  <td className="py-2 px-3 text-muted-foreground">{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h4 className="font-semibold text-base mt-2">Example Request</h4>
        <CodeBlock code={`// Get all projects for a user\nGET /projects?userId=user_1&_sort=createdAt&_order=desc\n\n// Search projects\nGET /projects?q=ecommerce\n\n// Paginate\nGET /projects?_page=1&_limit=10`} lang="http" />
      </div>
    ),
  },
  {
    id: 'project-structure', title: '📁 Project Structure',
    content: (
      <div className="space-y-4 text-sm text-foreground leading-relaxed">
        <CodeBlock code={`ai-code-generator/
├── src/
│   ├── components/
│   │   ├── ui/            # Button, Input, Card, etc.
│   │   └── layout/        # Sidebar, TopNav, DashboardLayout
│   ├── pages/
│   │   ├── auth/          # Login, Register, ForgotPassword
│   │   ├── dashboard/     # Home, Generator, Projects, etc.
│   │   ├── admin/         # AdminDashboard, AdminUsers, etc.
│   │   └── errors/        # 404, 500
│   ├── hooks/             # useProjects, useNotifications, etc.
│   ├── services/          # api.ts, authService.ts, generatorService.ts
│   ├── store/             # authStore.ts, themeStore.ts
│   ├── types/             # TypeScript interfaces
│   ├── constants/         # Routes, keys, config
│   └── lib/               # utils.ts helpers
├── db.json                # JSON Server database
├── tailwind.config.js     # Design tokens
├── vite.config.ts         # Build config
└── package.json`} lang="text" />
        <h4 className="font-semibold text-base mt-2">Key Files</h4>
        <div className="space-y-2">
          {[
            { file: 'src/App.tsx', desc: 'Root component — routing, auth guards, query client' },
            { file: 'src/store/authStore.ts', desc: 'Zustand store — user/admin session state' },
            { file: 'src/services/authService.ts', desc: 'Login, register, profile update logic' },
            { file: 'src/services/generatorService.ts', desc: 'AI code generation engine (mock + real API ready)' },
            { file: 'db.json', desc: 'JSON Server database with all resources' },
          ].map((item) => (
            <div key={item.file} className="flex gap-3 p-3 rounded-lg bg-muted/30 border border-border">
              <code className="text-xs text-primary font-mono flex-shrink-0">{item.file}</code>
              <span className="text-xs text-muted-foreground">{item.desc}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: 'deployment', title: '🚀 Deployment',
    content: (
      <div className="space-y-4 text-sm text-foreground leading-relaxed">
        <h4 className="font-semibold text-base">Build for Production</h4>
        <CodeBlock code="npm run build\n# Output in dist/ folder" lang="bash" />
        <h4 className="font-semibold text-base">Deploy to Vercel</h4>
        <ol className="list-decimal ml-5 space-y-1 text-muted-foreground">
          <li>Push code to GitHub</li>
          <li>Import repo on <a href="https://vercel.com" target="_blank" className="text-primary hover:underline inline-flex items-center gap-1">vercel.com <ExternalLink className="h-3 w-3" /></a></li>
          <li>Set Framework: <strong className="text-foreground">Vite</strong></li>
          <li>Build command: <code className="text-foreground">npm run build</code></li>
          <li>Output dir: <code className="text-foreground">dist</code></li>
        </ol>
        <h4 className="font-semibold text-base mt-2">Environment Variables</h4>
        <CodeBlock code={`VITE_API_BASE_URL=https://your-api.com\nVITE_APP_NAME="AI Code Generator"`} lang=".env" />
        <h4 className="font-semibold text-base mt-2">Git Commands</h4>
        <CodeBlock code={`git init\ngit add .\ngit commit -m "feat: initial commit"\ngit remote add origin https://github.com/user/repo.git\ngit branch -M main\ngit push -u origin main`} lang="bash" />
      </div>
    ),
  },
];

export const DocumentationPage = () => {
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(['getting-started']));
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState('getting-started');

  const toggle = (id: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setActiveId(id);
  };

  const filtered = docs.filter((d) =>
    d.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-1 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 flex items-center justify-center">
            <FileText className="h-5 w-5 text-white" />
          </div>
          Documentation
        </h1>
        <p className="text-muted-foreground">Complete guide to using AI Code Generator</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar nav */}
        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardContent className="p-3">
              <div className="relative mb-3">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search docs..."
                  className="w-full h-8 pl-8 pr-3 rounded-lg border border-input bg-background text-xs focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <nav className="space-y-1">
                {filtered.map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => { toggle(doc.id); document.getElementById(doc.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      activeId === doc.id
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                    }`}
                  >
                    {doc.title}
                  </button>
                ))}
              </nav>
            </CardContent>
          </Card>
        </div>

        {/* Content */}
        <div className="lg:col-span-3 space-y-4">
          {filtered.map((doc) => (
            <Card key={doc.id} id={doc.id} className={`transition-all duration-200 ${activeId === doc.id ? 'border-primary/30' : ''}`}>
              <button
                onClick={() => toggle(doc.id)}
                className="w-full flex items-center justify-between p-5 text-left"
              >
                <h2 className="text-base font-bold text-foreground">{doc.title}</h2>
                {openSections.has(doc.id)
                  ? <ChevronDown className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  : <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                }
              </button>
              {openSections.has(doc.id) && (
                <CardContent className="pt-0 px-5 pb-5 border-t border-border">
                  <div className="mt-4">{doc.content}</div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
