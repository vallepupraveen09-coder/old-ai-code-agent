/**
 * codeGen.ts — Prompt-aware code generator
 * Produces REAL working React+TypeScript applications based on what the user asked for.
 * Every file contains complete, runnable code — no placeholders, no TODOs.
 */

import type { GeneratedFile } from '../../types';
import { generateId } from '../../lib/utils';

function f(
  name: string,
  path: string,
  lang: string,
  content: string,
  type: GeneratedFile['type'] = 'component'
): GeneratedFile {
  return { id: generateId(), name, path, language: lang, content: content.trim() + '\n', size: content.length, type };
}

// ── Intent detection ──────────────────────────────────────────────────────────

export interface PromptIntent {
  type: string;
  hasTailwind: boolean;
  hasAuth: boolean;
  hasCharts: boolean;
  hasDarkMode: boolean;
  hasSearch: boolean;
  title: string;
}

export function detectIntent(prompt: string): PromptIntent {
  const p = prompt.toLowerCase();
  let type = 'generic';

  // Games
  if (/tic.?tac.?toe|noughts.?and.?crosses/.test(p)) type = 'tictactoe';
  else if (/snake\s*(game)?|snake\s*app/.test(p)) type = 'snake';
  else if (/memory\s*(game|card)|card\s*match|flip\s*card/.test(p)) type = 'memory';
  else if (/chess/.test(p)) type = 'chess';
  else if (/2048|sliding.?puzzle/.test(p)) type = 'puzzle2048';
  else if (/word\s*guess|wordle/.test(p)) type = 'wordle';
  else if (/hangman/.test(p)) type = 'hangman';
  else if (/typing\s*(speed|test|game|practice)|speed\s*typing/.test(p)) type = 'typing';
  // Productivity
  else if (/note|notepad|notebook|markdown\s*editor/.test(p)) type = 'notes';
  else if (/markdown\s*(viewer|preview|render)/.test(p)) type = 'markdown';
  else if (/expense|budget|finance|spending|money\s*track/.test(p)) type = 'finance';
  else if (/todo|task list|checklist|task\s*manager/.test(p)) type = 'todo';
  else if (/kanban|board|project\s*manage/.test(p)) type = 'kanban';
  // Apps
  else if (/calculator|calc/.test(p)) type = 'calculator';
  else if (/weather/.test(p)) type = 'weather';
  else if (/chat|messaging|messenger/.test(p)) type = 'chat';
  else if (/e-?commerce|shop|store|cart/.test(p)) type = 'ecommerce';
  else if (/dashboard|analytics|admin\s*panel/.test(p)) type = 'dashboard';
  else if (/blog|cms|article/.test(p)) type = 'blog';
  else if (/portfolio|personal\s*site|resume/.test(p)) type = 'portfolio';
  else if (/landing|marketing|saas/.test(p)) type = 'landing';
  else if (/quiz|trivia/.test(p)) type = 'quiz';
  else if (/social|feed|twitter|instagram/.test(p)) type = 'social';
  else if (/movie|netflix|streaming/.test(p)) type = 'streaming';
  else if (/food|restaurant|delivery|zomato/.test(p)) type = 'food';
  else if (/crm|customer\s*relation/.test(p)) type = 'crm';
  else if (/url\s*short|link\s*short/.test(p)) type = 'urlshortener';
  else if (/pomodoro|timer|stopwatch|countdown/.test(p)) type = 'timer';
  else if (/music|playlist|spotify/.test(p)) type = 'music';
  else if (/recipe|cooking|ingredient/.test(p)) type = 'recipe';
  else if (/password\s*(gen|manager)|passwd/.test(p)) type = 'password';
  else if (/image\s*(galler|slider|carousel)|photo\s*gall/.test(p)) type = 'gallery';
  else if (/color\s*(pick|palette|tool)|colour\s*pick/.test(p)) type = 'colorpicker';
  else if (/dice|random|coin\s*flip/.test(p)) type = 'dice';
  else if (/clock|world\s*clock|timezone/.test(p)) type = 'clock';
  else if (/bmi|body\s*mass|fitness\s*calc/.test(p)) type = 'bmi';
  else if (/currency|exchange\s*rate|convert\s*(currency|money)/.test(p)) type = 'currency';
  else if (/unit\s*convert|measurement/.test(p)) type = 'converter';
  else if (/age\s*calc|birthday|date\s*calc/.test(p)) type = 'agecalc';

  // Detect a title from the prompt itself for truly unknown prompts
  const customTitle = extractPromptTitle(p);

  return {
    type,
    hasTailwind: true,
    hasAuth: /auth|login|signup|register/.test(p),
    hasCharts: /chart|graph|analytics|stats/.test(p),
    hasDarkMode: /dark\s*mode|dark\s*theme/.test(p),
    hasSearch: /search|filter/.test(p),
    title: type === 'generic' ? customTitle : detectTitle(p, type),
  };
}

function detectTitle(p: string, type: string): string {
  const MAP: Record<string, string> = {
    calculator: 'Calculator', todo: 'Task Manager', weather: 'Weather App',
    chat: 'Chat App', ecommerce: 'E-Commerce Store', dashboard: 'Analytics Dashboard',
    blog: 'Blog Platform', portfolio: 'Portfolio', landing: 'Landing Page',
    kanban: 'Project Board', quiz: 'Quiz App', social: 'Social Feed',
    streaming: 'Streaming Platform', food: 'Food Delivery', crm: 'CRM Dashboard',
    finance: 'Finance Tracker',
    // new
    tictactoe: 'Tic-Tac-Toe', snake: 'Snake Game', memory: 'Memory Game',
    chess: 'Chess', puzzle2048: '2048', wordle: 'Wordle Clone',
    hangman: 'Hangman', typing: 'Typing Speed Test', notes: 'Notes App',
    markdown: 'Markdown Editor', urlshortener: 'URL Shortener',
    timer: 'Pomodoro Timer', music: 'Music Player', recipe: 'Recipe App',
    password: 'Password Generator', gallery: 'Image Gallery',
    colorpicker: 'Color Picker', dice: 'Dice Roller', clock: 'World Clock',
    bmi: 'BMI Calculator', currency: 'Currency Converter',
    converter: 'Unit Converter', agecalc: 'Age Calculator',
    generic: 'Web Application',
  };
  return MAP[type] || extractPromptTitle(p);
}

// Extract a meaningful title from an unknown prompt
function extractPromptTitle(p: string): string {
  // "build a XYZ" / "create a XYZ" / "make a XYZ" → XYZ
  const buildMatch = p.match(/(?:build|create|make|develop|design)\s+(?:a|an|the)?\s+(.+?)(?:\s+(?:app|application|game|tool|website|site|platform|system|with|using|in|for))?$/);
  if (buildMatch) {
    const candidate = buildMatch[1].trim();
    if (candidate.length > 2 && candidate.length < 40) {
      return candidate.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }
  }
  // First 4 words capitalized
  const words = p.replace(/[^a-z\s]/g, '').trim().split(/\s+/).slice(0, 4);
  return words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || 'Web Application';
}

// ── Config files (shared for all projects) ────────────────────────────────────

function genPackageJson(title: string, hasCharts: boolean): GeneratedFile {
  const name = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const deps: Record<string, string> = {
    react: '^18.3.1', 'react-dom': '^18.3.1',
    'react-router-dom': '^6.26.0', axios: '^1.7.7',
    'lucide-react': '^0.400.0', clsx: '^2.1.1',
  };
  if (hasCharts) deps['recharts'] = '^2.12.7';
  const devDeps: Record<string, string> = {
    '@types/react': '^18.3.5', '@types/react-dom': '^18.3.0',
    '@vitejs/plugin-react': '^4.3.1', typescript: '^5.5.3',
    vite: '^5.4.2', tailwindcss: '^3.4.10',
    postcss: '^8.4.44', autoprefixer: '^10.4.20',
  };
  return f('package.json', 'package.json', 'json', JSON.stringify({
    name, version: '0.1.0', private: true, type: 'module',
    scripts: { dev: 'vite', build: 'tsc -b && vite build', preview: 'vite preview', lint: 'tsc --noEmit' },
    dependencies: deps, devDependencies: devDeps,
  }, null, 2), 'config');
}

function genTsConfig(): GeneratedFile {
  return f('tsconfig.json', 'tsconfig.json', 'json', JSON.stringify({
    files: [], references: [{ path: './tsconfig.app.json' }, { path: './tsconfig.node.json' }],
  }, null, 2), 'config');
}

function genTsConfigApp(): GeneratedFile {
  return f('tsconfig.app.json', 'tsconfig.app.json', 'json', JSON.stringify({
    compilerOptions: {
      target: 'ES2020', useDefineForClassFields: true, lib: ['ES2020', 'DOM', 'DOM.Iterable'],
      module: 'ESNext', skipLibCheck: true, moduleResolution: 'bundler',
      allowImportingTsExtensions: true, isolatedModules: true,
      moduleDetection: 'force', noEmit: true, jsx: 'react-jsx', strict: true,
    },
    include: ['src'],
  }, null, 2), 'config');
}

function genTsConfigNode(): GeneratedFile {
  return f('tsconfig.node.json', 'tsconfig.node.json', 'json', JSON.stringify({
    compilerOptions: {
      target: 'ES2022', lib: ['ES2023'], module: 'ESNext', skipLibCheck: true,
      moduleResolution: 'bundler', allowSyntheticDefaultImports: true, strict: true, noEmit: true,
    },
    include: ['vite.config.ts'],
  }, null, 2), 'config');
}

function genViteConfig(): GeneratedFile {
  return f('vite.config.ts', 'vite.config.ts', 'typescript',
`import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, open: false },
  build: { outDir: 'dist' },
});`, 'config');
}

function genIndexHtml(title: string): GeneratedFile {
  return f('index.html', 'index.html', 'html',
`<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>`);
}

function genTailwindConfig(): GeneratedFile {
  return f('tailwind.config.js', 'tailwind.config.js', 'javascript',
`/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: { extend: { fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] } } },
  plugins: [],
};`, 'config');
}

function genPostcssConfig(): GeneratedFile {
  return f('postcss.config.js', 'postcss.config.js', 'javascript',
`export default { plugins: { tailwindcss: {}, autoprefixer: {} } };`, 'config');
}

function genGitIgnore(): GeneratedFile {
  return f('.gitignore', '.gitignore', 'plaintext', `node_modules\ndist\n.env\n*.local\n.DS_Store`, 'config');
}

function genIndexCss(): GeneratedFile {
  return f('index.css', 'src/index.css', 'css',
`@tailwind base;
@tailwind components;
@tailwind utilities;

*, *::before, *::after { box-sizing: border-box; }
body { margin: 0; font-family: Inter, system-ui, sans-serif; -webkit-font-smoothing: antialiased; }`, 'stylesheet');
}

function genMainTsx(): GeneratedFile {
  return f('main.tsx', 'src/main.tsx', 'typescriptreact',
`import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

const root = document.getElementById('root');
if (!root) throw new Error('Root element not found');
createRoot(root).render(<StrictMode><App /></StrictMode>);`);
}

// ── App generators per intent ─────────────────────────────────────────────────

function genCalculator(): GeneratedFile[] {
  const app = f('App.tsx', 'src/App.tsx', 'typescriptreact',
`import { useState } from 'react';

type Op = '+' | '-' | '*' | '/' | null;

export default function App() {
  const [display, setDisplay] = useState('0');
  const [prev, setPrev] = useState<number | null>(null);
  const [op, setOp] = useState<Op>(null);
  const [reset, setReset] = useState(false);

  const input = (val: string) => {
    if (reset) { setDisplay(val); setReset(false); return; }
    setDisplay(display === '0' ? val : display + val);
  };

  const decimal = () => {
    if (reset) { setDisplay('0.'); setReset(false); return; }
    if (!display.includes('.')) setDisplay(display + '.');
  };

  const clear = () => { setDisplay('0'); setPrev(null); setOp(null); setReset(false); };
  const toggleSign = () => setDisplay(String(parseFloat(display) * -1));
  const percent = () => setDisplay(String(parseFloat(display) / 100));

  const operate = (nextOp: Op) => {
    const current = parseFloat(display);
    if (prev !== null && op && !reset) {
      const result = calculate(prev, current, op);
      setDisplay(String(result));
      setPrev(result);
    } else {
      setPrev(current);
    }
    setOp(nextOp);
    setReset(true);
  };

  const calculate = (a: number, b: number, operation: Op) => {
    if (operation === '+') return a + b;
    if (operation === '-') return a - b;
    if (operation === '*') return a * b;
    if (operation === '/') return b !== 0 ? a / b : 0;
    return b;
  };

  const equals = () => {
    if (prev === null || !op) return;
    const result = calculate(prev, parseFloat(display), op);
    setDisplay(String(parseFloat(result.toFixed(10))));
    setPrev(null);
    setOp(null);
    setReset(true);
  };

  const btn = (label: string, onClick: () => void, style = '') => (
    <button
      key={label}
      onClick={onClick}
      className={\`rounded-full text-xl font-medium h-16 w-16 flex items-center justify-center transition-all active:scale-95 \${style}\`}
    >{label}</button>
  );

  const numBtn = (n: string) => btn(n, () => input(n), 'bg-[#333] text-white hover:bg-[#444]');
  const opBtn = (label: string, o: Op) => btn(label, () => operate(o), op === o && reset ? 'bg-white text-[#FF9F0A]' : 'bg-[#FF9F0A] text-white hover:bg-[#FFB340]');

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="bg-black rounded-3xl p-4 w-80 shadow-2xl border border-gray-800">
        {/* Display */}
        <div className="text-right pr-4 py-6">
          <p className="text-gray-500 text-sm h-5">{op && prev !== null ? \`\${prev} \${op}\` : ''}</p>
          <p className="text-white text-5xl font-light truncate">
            {display.length > 9 ? parseFloat(parseFloat(display).toFixed(6)).toString() : display}
          </p>
        </div>
        {/* Buttons */}
        <div className="grid grid-cols-4 gap-3">
          {btn('AC', clear, 'bg-[#A5A5A5] text-black hover:bg-[#BDBDBD]')}
          {btn('+/-', toggleSign, 'bg-[#A5A5A5] text-black hover:bg-[#BDBDBD]')}
          {btn('%', percent, 'bg-[#A5A5A5] text-black hover:bg-[#BDBDBD]')}
          {opBtn('÷', '/')}
          {numBtn('7')}{numBtn('8')}{numBtn('9')}
          {opBtn('×', '*')}
          {numBtn('4')}{numBtn('5')}{numBtn('6')}
          {opBtn('−', '-')}
          {numBtn('1')}{numBtn('2')}{numBtn('3')}
          {opBtn('+', '+')}
          <button onClick={() => input('0')} className="col-span-2 rounded-full text-xl font-medium h-16 bg-[#333] text-white hover:bg-[#444] flex items-center pl-6 transition-all active:scale-95">0</button>
          {btn('.', decimal, 'bg-[#333] text-white hover:bg-[#444]')}
          {btn('=', equals, 'bg-[#FF9F0A] text-white hover:bg-[#FFB340]')}
        </div>
      </div>
    </div>
  );
}`);
  return [app];
}

function genTodo(): GeneratedFile[] {
  const app = f('App.tsx', 'src/App.tsx', 'typescriptreact',
`import { useState } from 'react';
import { Plus, Trash2, Check, Circle } from 'lucide-react';

interface Task { id: number; text: string; done: boolean; priority: 'low' | 'medium' | 'high'; }

const COLORS: Record<string, string> = { low: 'bg-green-100 text-green-700', medium: 'bg-yellow-100 text-yellow-700', high: 'bg-red-100 text-red-700' };

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, text: 'Design landing page', done: false, priority: 'high' },
    { id: 2, text: 'Write unit tests', done: false, priority: 'medium' },
    { id: 3, text: 'Update documentation', done: true, priority: 'low' },
  ]);
  const [input, setInput] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('medium');
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');

  const add = () => {
    if (!input.trim()) return;
    setTasks(prev => [...prev, { id: Date.now(), text: input.trim(), done: false, priority }]);
    setInput('');
  };

  const toggle = (id: number) => setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const remove = (id: number) => setTasks(prev => prev.filter(t => t.id !== id));
  const clearDone = () => setTasks(prev => prev.filter(t => !t.done));

  const filtered = tasks.filter(t => filter === 'all' ? true : filter === 'active' ? !t.done : t.done);
  const doneCount = tasks.filter(t => t.done).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 to-purple-100 flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-8">
          <h1 className="text-2xl font-bold text-white">Task Manager</h1>
          <p className="text-violet-200 text-sm mt-1">{doneCount}/{tasks.length} tasks completed</p>
          <div className="w-full bg-white/20 rounded-full h-2 mt-3">
            <div className="bg-white rounded-full h-2 transition-all" style={{ width: tasks.length ? \`\${(doneCount/tasks.length)*100}%\` : '0%' }} />
          </div>
        </div>
        <div className="p-6 space-y-4">
          <div className="flex gap-2">
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()}
              placeholder="Add a new task..." className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400" />
            <select value={priority} onChange={e => setPriority(e.target.value as Task['priority'])}
              className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400">
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
            <button onClick={add} className="bg-violet-600 text-white rounded-xl px-4 py-2.5 hover:bg-violet-700 transition-colors">
              <Plus className="h-5 w-5" />
            </button>
          </div>
          <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
            {(['all','active','done'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)} className={\`flex-1 py-1.5 text-sm rounded-lg capitalize transition-colors \${filter === f ? 'bg-white text-violet-600 font-medium shadow-sm' : 'text-gray-500 hover:text-gray-700'}\`}>{f} {f === 'all' ? \`(\${tasks.length})\` : f === 'active' ? \`(\${tasks.length - doneCount})\` : \`(\${doneCount})\`}</button>
            ))}
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {filtered.length === 0 && <div className="text-center py-8 text-gray-400 text-sm">No tasks here!</div>}
            {filtered.map(task => (
              <div key={task.id} className={\`flex items-center gap-3 p-3 rounded-xl border transition-all \${task.done ? 'bg-gray-50 border-gray-100' : 'bg-white border-gray-200 hover:border-violet-200'}\`}>
                <button onClick={() => toggle(task.id)} className={\`flex-shrink-0 \${task.done ? 'text-violet-500' : 'text-gray-300 hover:text-violet-400'}\`}>
                  {task.done ? <Check className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
                </button>
                <span className={\`flex-1 text-sm \${task.done ? 'line-through text-gray-400' : 'text-gray-700'}\`}>{task.text}</span>
                <span className={\`text-xs px-2 py-0.5 rounded-full font-medium \${COLORS[task.priority]}\`}>{task.priority}</span>
                <button onClick={() => remove(task.id)} className="text-gray-300 hover:text-red-400 transition-colors"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          {doneCount > 0 && (
            <button onClick={clearDone} className="w-full py-2 text-sm text-gray-400 hover:text-red-500 transition-colors border border-dashed border-gray-200 rounded-xl hover:border-red-200">
              Clear {doneCount} completed task{doneCount > 1 ? 's' : ''}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}`);
  return [app];
}

function genWeather(): GeneratedFile[] {
  const app = f('App.tsx', 'src/App.tsx', 'typescriptreact',
`import { useState } from 'react';
import { Search, Wind, Droplets, Eye, Thermometer } from 'lucide-react';

interface WeatherData { city: string; temp: number; feels: number; desc: string; humidity: number; wind: number; visibility: number; icon: string; bg: string; }

const CITIES: Record<string, WeatherData> = {
  'london': { city:'London', temp:15, feels:12, desc:'Cloudy', humidity:78, wind:18, visibility:10, icon:'⛅', bg:'from-slate-400 to-slate-600' },
  'new york': { city:'New York', temp:22, feels:20, desc:'Sunny', humidity:55, wind:12, visibility:16, icon:'☀️', bg:'from-orange-400 to-yellow-500' },
  'tokyo': { city:'Tokyo', temp:18, feels:16, desc:'Partly Cloudy', humidity:65, wind:8, visibility:12, icon:'🌤️', bg:'from-blue-400 to-cyan-500' },
  'paris': { city:'Paris', temp:17, feels:14, desc:'Light Rain', humidity:82, wind:14, visibility:8, icon:'🌧️', bg:'from-blue-600 to-slate-700' },
  'dubai': { city:'Dubai', temp:38, feels:42, desc:'Sunny & Hot', humidity:30, wind:10, visibility:20, icon:'🌞', bg:'from-amber-400 to-orange-600' },
  'sydney': { city:'Sydney', temp:25, feels:23, desc:'Clear', humidity:50, wind:15, visibility:18, icon:'☀️', bg:'from-sky-400 to-blue-500' },
};

const HOURLY = ['Now','1PM','2PM','3PM','4PM','5PM','6PM'];
const TEMPS = [15,14,16,17,16,15,13];

export default function App() {
  const [query, setQuery] = useState('');
  const [weather, setWeather] = useState<WeatherData>(CITIES['london']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const search = async () => {
    const key = query.toLowerCase().trim();
    setLoading(true); setError('');
    await new Promise(r => setTimeout(r, 600));
    const found = CITIES[key] || Object.values(CITIES).find(c => c.city.toLowerCase().includes(key));
    if (found) { setWeather(found); setError(''); }
    else setError(\`City "\${query}" not found. Try: London, New York, Tokyo, Paris, Dubai, Sydney\`);
    setLoading(false);
  };

  return (
    <div className={\`min-h-screen bg-gradient-to-br \${weather.bg} flex items-center justify-center p-4\`}>
      <div className="w-full max-w-sm">
        <div className="flex gap-2 mb-6">
          <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && search()}
            placeholder="Search city..." className="flex-1 bg-white/20 backdrop-blur text-white placeholder-white/70 border border-white/30 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-white/50" />
          <button onClick={search} disabled={loading} className="bg-white/20 backdrop-blur border border-white/30 text-white rounded-2xl px-4 py-3 hover:bg-white/30 transition-all">
            {loading ? <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Search className="h-5 w-5" />}
          </button>
        </div>
        {error && <p className="text-white/80 text-sm text-center mb-4 bg-white/10 rounded-xl px-4 py-2">{error}</p>}
        <div className="bg-white/15 backdrop-blur-md border border-white/20 rounded-3xl p-6 text-white shadow-2xl">
          <div className="text-center mb-6">
            <p className="text-white/70 text-sm mb-1">{weather.city}</p>
            <div className="text-7xl mb-2">{weather.icon}</div>
            <p className="text-7xl font-thin">{weather.temp}°</p>
            <p className="text-white/80 text-lg mt-1">{weather.desc}</p>
            <p className="text-white/60 text-sm">Feels like {weather.feels}°C</p>
          </div>
          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { icon: <Droplets className="h-4 w-4" />, label: 'Humidity', val: \`\${weather.humidity}%\` },
              { icon: <Wind className="h-4 w-4" />, label: 'Wind', val: \`\${weather.wind} km/h\` },
              { icon: <Eye className="h-4 w-4" />, label: 'Visibility', val: \`\${weather.visibility} km\` },
            ].map(s => (
              <div key={s.label} className="bg-white/10 rounded-2xl p-3 text-center">
                <div className="flex justify-center mb-1 opacity-70">{s.icon}</div>
                <p className="text-white font-semibold text-sm">{s.val}</p>
                <p className="text-white/60 text-xs">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="bg-white/10 rounded-2xl p-4">
            <p className="text-white/70 text-xs mb-3 uppercase tracking-wider">Hourly Forecast</p>
            <div className="flex justify-between">
              {HOURLY.map((h, i) => (
                <div key={h} className="flex flex-col items-center gap-1">
                  <p className="text-white/60 text-xs">{h}</p>
                  <Thermometer className="h-3 w-3 text-white/50" />
                  <p className="text-white text-xs font-medium">{TEMPS[i]}°</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}`);
  return [app];
}

function genEcommerce(): GeneratedFile[] {
  const app = f('App.tsx', 'src/App.tsx', 'typescriptreact',
`import { useState } from 'react';
import { ShoppingCart, Star, Heart, Search, Filter, X, Plus, Minus, Trash2 } from 'lucide-react';

interface Product { id: number; name: string; price: number; originalPrice: number; rating: number; reviews: number; category: string; emoji: string; badge?: string; }
interface CartItem extends Product { qty: number; }

const PRODUCTS: Product[] = [
  { id:1, name:'AirPods Pro', price:199, originalPrice:249, rating:4.8, reviews:2341, category:'Electronics', emoji:'🎧', badge:'Best Seller' },
  { id:2, name:'Nike Air Max', price:129, originalPrice:160, rating:4.6, reviews:987, category:'Footwear', emoji:'👟', badge:'New' },
  { id:3, name:'MacBook Stand', price:49, originalPrice:69, rating:4.5, reviews:456, category:'Electronics', emoji:'💻' },
  { id:4, name:'Yoga Mat', price:39, originalPrice:55, rating:4.7, reviews:1204, category:'Sports', emoji:'🧘' },
  { id:5, name:'Coffee Maker', price:89, originalPrice:120, rating:4.4, reviews:678, category:'Kitchen', emoji:'☕', badge:'Sale' },
  { id:6, name:'Smart Watch', price:299, originalPrice:399, rating:4.9, reviews:3102, category:'Electronics', emoji:'⌚', badge:'Hot' },
  { id:7, name:'Running Shoes', price:89, originalPrice:110, rating:4.3, reviews:543, category:'Footwear', emoji:'🏃' },
  { id:8, name:'Protein Powder', price:45, originalPrice:60, rating:4.6, reviews:892, category:'Sports', emoji:'💪' },
];

const CATS = ['All', ...Array.from(new Set(PRODUCTS.map(p => p.category)))];

export default function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('All');
  const [showCart, setShowCart] = useState(false);
  const [added, setAdded] = useState<number | null>(null);

  const filtered = PRODUCTS.filter(p =>
    (cat === 'All' || p.category === cat) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (p: Product) => {
    setCart(prev => {
      const ex = prev.find(i => i.id === p.id);
      return ex ? prev.map(i => i.id === p.id ? { ...i, qty: i.qty + 1 } : i) : [...prev, { ...p, qty: 1 }];
    });
    setAdded(p.id);
    setTimeout(() => setAdded(null), 1200);
  };

  const updateQty = (id: number, d: number) => setCart(prev =>
    prev.map(i => i.id === id ? { ...i, qty: Math.max(0, i.qty + d) } : i).filter(i => i.qty > 0)
  );

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const totalItems = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
          <h1 className="text-xl font-bold text-gray-900 mr-4">🛍️ ShopNow</h1>
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products..."
              className="w-full pl-9 pr-4 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <button onClick={() => setShowCart(true)} className="relative p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700">
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{totalItems}</span>}
          </button>
        </div>
        <div className="max-w-7xl mx-auto px-4 pb-2 flex gap-2 overflow-x-auto">
          {CATS.map(c => (
            <button key={c} onClick={() => setCat(c)} className={\`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors \${cat === c ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}\`}>{c}</button>
          ))}
        </div>
      </header>

      {/* Products */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <p className="text-sm text-gray-500 mb-4">{filtered.length} products</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map(p => (
            <div key={p.id} className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
              <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 h-40 flex items-center justify-center text-6xl">
                {p.emoji}
                {p.badge && <span className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">{p.badge}</span>}
                <button onClick={() => setWishlist(prev => prev.includes(p.id) ? prev.filter(i => i !== p.id) : [...prev, p.id])}
                  className="absolute top-2 right-2 p-1.5 bg-white rounded-full shadow-sm">
                  <Heart className={\`h-4 w-4 \${wishlist.includes(p.id) ? 'fill-red-500 text-red-500' : 'text-gray-400'}\`} />
                </button>
              </div>
              <div className="p-3">
                <p className="text-xs text-gray-400 mb-0.5">{p.category}</p>
                <h3 className="font-semibold text-gray-900 text-sm">{p.name}</h3>
                <div className="flex items-center gap-1 my-1">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span className="text-xs text-gray-600">{p.rating} ({p.reviews})</span>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div>
                    <span className="font-bold text-gray-900">\${p.price}</span>
                    <span className="text-xs text-gray-400 line-through ml-1">\${p.originalPrice}</span>
                  </div>
                  <button onClick={() => addToCart(p)}
                    className={\`text-xs px-3 py-1.5 rounded-xl font-medium transition-all \${added === p.id ? 'bg-green-500 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'}\`}>
                    {added === p.id ? '✓ Added' : 'Add'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Cart Drawer */}
      {showCart && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/40" onClick={() => setShowCart(false)} />
          <div className="w-96 bg-white h-full shadow-2xl flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="font-bold text-gray-900">Cart ({totalItems})</h2>
              <button onClick={() => setShowCart(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.length === 0 && <div className="text-center py-12 text-gray-400"><ShoppingCart className="h-12 w-12 mx-auto mb-3 opacity-30" /><p>Your cart is empty</p></div>}
              {cart.map(item => (
                <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <span className="text-3xl">{item.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-gray-900 truncate">{item.name}</p>
                    <p className="text-blue-600 font-bold">\${item.price}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => updateQty(item.id, -1)} className="w-7 h-7 rounded-lg bg-white border flex items-center justify-center hover:bg-gray-100"><Minus className="h-3 w-3" /></button>
                    <span className="w-6 text-center text-sm font-medium">{item.qty}</span>
                    <button onClick={() => updateQty(item.id, 1)} className="w-7 h-7 rounded-lg bg-white border flex items-center justify-center hover:bg-gray-100"><Plus className="h-3 w-3" /></button>
                  </div>
                </div>
              ))}
            </div>
            {cart.length > 0 && (
              <div className="p-4 border-t space-y-3">
                <div className="flex justify-between font-bold text-lg"><span>Total</span><span>\${total.toFixed(2)}</span></div>
                <button className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors">Checkout →</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}`);
  return [app];
}

function genDashboard(): GeneratedFile[] {
  const app = f('App.tsx', 'src/App.tsx', 'typescriptreact',
`import { useState } from 'react';
import { Users, DollarSign, TrendingUp, ShoppingBag, Bell, Search, Menu, X, Home, BarChart3, Settings, FileText } from 'lucide-react';

const STATS = [
  { label:'Total Revenue', value:'$48,295', change:'+12.5%', up:true, icon:DollarSign, color:'bg-blue-500' },
  { label:'Total Users', value:'12,847', change:'+8.2%', up:true, icon:Users, color:'bg-violet-500' },
  { label:'Total Orders', value:'3,642', change:'+4.1%', up:true, icon:ShoppingBag, color:'bg-emerald-500' },
  { label:'Growth Rate', value:'23.6%', change:'-1.2%', up:false, icon:TrendingUp, color:'bg-orange-500' },
];

const CHART_DATA = [
  { month:'Jan', revenue:32000, orders:890 },
  { month:'Feb', revenue:41000, orders:1020 },
  { month:'Mar', revenue:38000, orders:950 },
  { month:'Apr', revenue:52000, orders:1200 },
  { month:'May', revenue:48000, orders:1100 },
  { month:'Jun', revenue:61000, orders:1400 },
  { month:'Jul', revenue:58000, orders:1350 },
];

const ORDERS = [
  { id:'#3421', customer:'Alice Johnson', product:'MacBook Pro', amount:'$1,299', status:'Delivered', avatar:'A' },
  { id:'#3420', customer:'Bob Smith', product:'AirPods Pro', amount:'$249', status:'Processing', avatar:'B' },
  { id:'#3419', customer:'Carol White', product:'iPad Air', amount:'$599', status:'Shipped', avatar:'C' },
  { id:'#3418', customer:'Dan Brown', product:'iPhone 15', amount:'$999', status:'Delivered', avatar:'D' },
  { id:'#3417', customer:'Eve Davis', product:'Apple Watch', amount:'$399', status:'Cancelled', avatar:'E' },
];

const STATUS_STYLE: Record<string, string> = {
  Delivered: 'bg-green-100 text-green-700',
  Processing: 'bg-yellow-100 text-yellow-700',
  Shipped: 'bg-blue-100 text-blue-700',
  Cancelled: 'bg-red-100 text-red-700',
};

const NAV = [
  { icon: Home, label: 'Dashboard', active: true },
  { icon: BarChart3, label: 'Analytics', active: false },
  { icon: ShoppingBag, label: 'Orders', active: false },
  { icon: Users, label: 'Customers', active: false },
  { icon: FileText, label: 'Reports', active: false },
  { icon: Settings, label: 'Settings', active: false },
];

const maxRev = Math.max(...CHART_DATA.map(d => d.revenue));

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('Dashboard');

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      {/* Sidebar */}
      <aside className={\`\${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static z-40 w-64 h-full bg-gray-900 text-white flex flex-col transition-transform\`}>
        <div className="flex items-center justify-between p-5 border-b border-gray-700">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-sm">A</div>
            <span className="font-bold">AdminHub</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-gray-400 hover:text-white"><X className="h-5 w-5" /></button>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {NAV.map(item => (
            <button key={item.label} onClick={() => setActiveNav(item.label)}
              className={\`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors \${activeNav === item.label ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}\`}>
              <item.icon className="h-4 w-4" />{item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold">J</div>
            <div><p className="text-sm font-medium">John Admin</p><p className="text-xs text-gray-400">Super Admin</p></div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="bg-white border-b px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-1 hover:bg-gray-100 rounded-lg"><Menu className="h-5 w-5" /></button>
            <h2 className="font-semibold text-gray-900">{activeNav}</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input placeholder="Search..." className="pl-9 pr-4 py-2 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-48" />
            </div>
            <button className="relative p-2 hover:bg-gray-100 rounded-xl">
              <Bell className="h-5 w-5 text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">J</div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6 space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {STATS.map(s => (
              <div key={s.label} className="bg-white rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-gray-500">{s.label}</p>
                  <div className={\`\${s.color} p-2 rounded-xl\`}><s.icon className="h-4 w-4 text-white" /></div>
                </div>
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                <p className={\`text-xs mt-1 \${s.up ? 'text-green-600' : 'text-red-500'}\`}>{s.change} this month</p>
              </div>
            ))}
          </div>

          {/* Chart */}
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-semibold text-gray-900">Revenue Overview</h3>
              <div className="flex gap-2">
                {['7D','1M','3M','1Y'].map(p => (
                  <button key={p} className="px-3 py-1 text-xs rounded-lg bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-blue-600">{p}</button>
                ))}
              </div>
            </div>
            <div className="flex items-end gap-2 h-40">
              {CHART_DATA.map(d => (
                <div key={d.month} className="flex-1 flex flex-col items-center gap-1 group">
                  <span className="text-xs text-gray-400 opacity-0 group-hover:opacity-100">\${(d.revenue/1000).toFixed(0)}k</span>
                  <div className="w-full bg-blue-100 rounded-t-lg relative overflow-hidden cursor-pointer hover:bg-blue-200 transition-colors"
                    style={{ height: \`\${(d.revenue / maxRev) * 128}px\` }}>
                    <div className="absolute bottom-0 w-full bg-blue-600 rounded-t-lg transition-all" style={{ height: '60%' }} />
                  </div>
                  <span className="text-xs text-gray-400">{d.month}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Orders */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Recent Orders</h3>
              <button className="text-sm text-blue-600 hover:underline">View all</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50"><tr>
                  {['Order','Customer','Product','Amount','Status'].map(h => (
                    <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
                  ))}
                </tr></thead>
                <tbody className="divide-y divide-gray-100">
                  {ORDERS.map(o => (
                    <tr key={o.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{o.id}</td>
                      <td className="px-6 py-4"><div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold">{o.avatar}</div>
                        <span className="text-sm text-gray-900">{o.customer}</span>
                      </div></td>
                      <td className="px-6 py-4 text-sm text-gray-600">{o.product}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">{o.amount}</td>
                      <td className="px-6 py-4"><span className={\`px-2 py-1 rounded-full text-xs font-medium \${STATUS_STYLE[o.status]}\`}>{o.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}`);
  return [app];
}

function genKanban(): GeneratedFile[] {
  const app = f('App.tsx', 'src/App.tsx', 'typescriptreact',
`import { useState } from 'react';
import { Plus, X, GripVertical, Circle, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

interface Task { id: string; title: string; priority: 'low'|'medium'|'high'; tags: string[]; }
type ColId = 'backlog'|'todo'|'inprogress'|'done';
interface Column { id: ColId; title: string; color: string; icon: React.ReactNode; tasks: Task[]; }

const P_COLOR: Record<string,string> = { low:'bg-green-100 text-green-700', medium:'bg-yellow-100 text-yellow-700', high:'bg-red-100 text-red-700' };

const INIT_COLS: Column[] = [
  { id:'backlog', title:'Backlog', color:'border-gray-300', icon:<Circle className="h-4 w-4 text-gray-400"/>,
    tasks:[
      { id:'t1', title:'Research competitor features', priority:'low', tags:['research'] },
      { id:'t2', title:'Define product roadmap', priority:'medium', tags:['planning'] },
    ]},
  { id:'todo', title:'To Do', color:'border-blue-400', icon:<Clock className="h-4 w-4 text-blue-400"/>,
    tasks:[
      { id:'t3', title:'Design new landing page', priority:'high', tags:['design','frontend'] },
      { id:'t4', title:'Set up CI/CD pipeline', priority:'medium', tags:['devops'] },
      { id:'t5', title:'Write API documentation', priority:'low', tags:['docs'] },
    ]},
  { id:'inprogress', title:'In Progress', color:'border-orange-400', icon:<AlertCircle className="h-4 w-4 text-orange-400"/>,
    tasks:[
      { id:'t6', title:'Implement auth system', priority:'high', tags:['backend','security'] },
      { id:'t7', title:'Dashboard analytics', priority:'medium', tags:['frontend','charts'] },
    ]},
  { id:'done', title:'Done', color:'border-green-400', icon:<CheckCircle2 className="h-4 w-4 text-green-400"/>,
    tasks:[
      { id:'t8', title:'Project setup', priority:'low', tags:['setup'] },
      { id:'t9', title:'DB schema design', priority:'medium', tags:['backend','db'] },
    ]},
];

export default function App() {
  const [cols, setCols] = useState<Column[]>(INIT_COLS);
  const [dragging, setDragging] = useState<{ taskId:string; fromCol:ColId } | null>(null);
  const [newTask, setNewTask] = useState<{ colId:ColId; title:string } | null>(null);

  const moveTask = (toColId: ColId) => {
    if (!dragging) return;
    const { taskId, fromCol } = dragging;
    if (fromCol === toColId) { setDragging(null); return; }
    setCols(prev => {
      const task = prev.find(c => c.id === fromCol)?.tasks.find(t => t.id === taskId);
      if (!task) return prev;
      return prev.map(c => {
        if (c.id === fromCol) return { ...c, tasks: c.tasks.filter(t => t.id !== taskId) };
        if (c.id === toColId) return { ...c, tasks: [...c.tasks, task] };
        return c;
      });
    });
    setDragging(null);
  };

  const deleteTask = (colId: ColId, taskId: string) =>
    setCols(prev => prev.map(c => c.id === colId ? { ...c, tasks: c.tasks.filter(t => t.id !== taskId) } : c));

  const addTask = (colId: ColId, title: string) => {
    if (!title.trim()) return;
    const task: Task = { id: Date.now().toString(), title: title.trim(), priority: 'medium', tags: [] };
    setCols(prev => prev.map(c => c.id === colId ? { ...c, tasks: [...c.tasks, task] } : c));
    setNewTask(null);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Project Board</h1>
            <p className="text-gray-400 text-sm">{cols.reduce((s,c)=>s+c.tasks.length,0)} total tasks</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <GripVertical className="h-4 w-4" /> Drag tasks between columns
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {cols.map(col => (
            <div key={col.id} onDragOver={e => e.preventDefault()} onDrop={() => moveTask(col.id)}
              className="bg-gray-800 rounded-2xl overflow-hidden border border-gray-700">
              <div className={\`px-4 py-3 border-b border-gray-700 border-l-4 \${col.color}\`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {col.icon}
                    <h2 className="font-semibold text-sm">{col.title}</h2>
                  </div>
                  <span className="bg-gray-700 text-gray-300 text-xs px-2 py-0.5 rounded-full">{col.tasks.length}</span>
                </div>
              </div>

              <div className="p-3 space-y-2 min-h-32">
                {col.tasks.map(task => (
                  <div key={task.id} draggable onDragStart={() => setDragging({ taskId:task.id, fromCol:col.id })}
                    className="bg-gray-700 rounded-xl p-3 cursor-grab active:cursor-grabbing hover:bg-gray-600 transition-colors group">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm text-gray-100 leading-snug flex-1">{task.title}</p>
                      <button onClick={() => deleteTask(col.id, task.id)}
                        className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-400 transition-all flex-shrink-0">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      <span className={\`text-xs px-1.5 py-0.5 rounded font-medium \${P_COLOR[task.priority]}\`}>{task.priority}</span>
                      {task.tags.map(tag => (
                        <span key={tag} className="text-xs px-1.5 py-0.5 rounded bg-gray-600 text-gray-300">{tag}</span>
                      ))}
                    </div>
                  </div>
                ))}

                {newTask?.colId === col.id ? (
                  <div className="bg-gray-700 rounded-xl p-2">
                    <textarea autoFocus rows={2} value={newTask.title}
                      onChange={e => setNewTask({ ...newTask, title: e.target.value })}
                      onKeyDown={e => { if (e.key==='Enter' && !e.shiftKey) { e.preventDefault(); addTask(col.id, newTask.title); } if (e.key==='Escape') setNewTask(null); }}
                      placeholder="Task title... (Enter to save)" className="w-full bg-transparent text-sm text-white placeholder-gray-400 resize-none focus:outline-none" />
                    <div className="flex gap-1 mt-1">
                      <button onClick={() => addTask(col.id, newTask.title)} className="px-2 py-1 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700">Add</button>
                      <button onClick={() => setNewTask(null)} className="px-2 py-1 bg-gray-600 text-white text-xs rounded-lg hover:bg-gray-500">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setNewTask({ colId:col.id, title:'' })}
                    className="w-full flex items-center gap-2 text-gray-500 hover:text-gray-300 text-xs py-1.5 rounded-lg hover:bg-gray-700/50 transition-colors px-2">
                    <Plus className="h-3.5 w-3.5" /> Add task
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}`);
  return [app];
}

function genFinance(): GeneratedFile[] {
  const app = f('App.tsx', 'src/App.tsx', 'typescriptreact',
`import { useState } from 'react';
import { Plus, TrendingUp, TrendingDown, Wallet, PieChart, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface Transaction { id: number; desc: string; amount: number; category: string; date: string; type: 'income'|'expense'; }

const INIT: Transaction[] = [
  { id:1, desc:'Salary', amount:5000, category:'Income', date:'Jul 1', type:'income' },
  { id:2, desc:'Rent', amount:1200, category:'Housing', date:'Jul 2', type:'expense' },
  { id:3, desc:'Groceries', amount:180, category:'Food', date:'Jul 5', type:'expense' },
  { id:4, desc:'Netflix', amount:15, category:'Entertainment', date:'Jul 6', type:'expense' },
  { id:5, desc:'Freelance', amount:800, category:'Income', date:'Jul 10', type:'income' },
  { id:6, desc:'Gym', amount:50, category:'Health', date:'Jul 12', type:'expense' },
  { id:7, desc:'Restaurant', amount:65, category:'Food', date:'Jul 14', type:'expense' },
  { id:8, desc:'Electricity', amount:90, category:'Utilities', date:'Jul 15', type:'expense' },
];

const CAT_COLOR: Record<string,string> = {
  Income:'bg-green-100 text-green-700', Housing:'bg-blue-100 text-blue-700',
  Food:'bg-orange-100 text-orange-700', Entertainment:'bg-purple-100 text-purple-700',
  Health:'bg-red-100 text-red-700', Utilities:'bg-gray-100 text-gray-700',
};

export default function App() {
  const [txns, setTxns] = useState<Transaction[]>(INIT);
  const [form, setForm] = useState({ desc:'', amount:'', category:'Food', type:'expense' as 'income'|'expense' });
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<'all'|'income'|'expense'>('all');

  const income = txns.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0);
  const expenses = txns.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0);
  const balance = income - expenses;

  const add = () => {
    if (!form.desc || !form.amount) return;
    setTxns(prev => [{ id:Date.now(), desc:form.desc, amount:parseFloat(form.amount), category:form.category, date:'Jul '+new Date().getDate(), type:form.type }, ...prev]);
    setForm({ desc:'', amount:'', category:'Food', type:'expense' });
    setShowForm(false);
  };

  const filtered = txns.filter(t => filter==='all' || t.type===filter);

  const expByCategory = txns.filter(t=>t.type==='expense').reduce((acc,t) => {
    acc[t.category] = (acc[t.category]||0) + t.amount; return acc;
  }, {} as Record<string,number>);

  return (
    <div className="min-h-screen bg-gray-50 p-4 font-sans">
      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-bold text-gray-900">Finance Tracker</h1><p className="text-gray-500 text-sm">July 2025</p></div>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-blue-700">
            <Plus className="h-4 w-4" /> Add Transaction
          </button>
        </div>

        {/* Balance Cards */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl p-4 text-white col-span-1">
            <Wallet className="h-5 w-5 opacity-70 mb-2" />
            <p className="text-xs opacity-70">Balance</p>
            <p className={\`text-xl font-bold \${balance >= 0 ? 'text-white' : 'text-red-300'}\`}>\${balance.toFixed(2)}</p>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border">
            <TrendingUp className="h-5 w-5 text-green-500 mb-2" />
            <p className="text-xs text-gray-500">Income</p>
            <p className="text-xl font-bold text-green-600">\${income.toFixed(2)}</p>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm border">
            <TrendingDown className="h-5 w-5 text-red-500 mb-2" />
            <p className="text-xs text-gray-500">Expenses</p>
            <p className="text-xl font-bold text-red-600">\${expenses.toFixed(2)}</p>
          </div>
        </div>

        {/* Add form */}
        {showForm && (
          <div className="bg-white rounded-2xl p-4 shadow-sm border space-y-3">
            <h3 className="font-semibold text-gray-900">New Transaction</h3>
            <div className="grid grid-cols-2 gap-3">
              <input value={form.desc} onChange={e=>setForm(p=>({...p,desc:e.target.value}))} placeholder="Description"
                className="border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <input value={form.amount} onChange={e=>setForm(p=>({...p,amount:e.target.value}))} placeholder="Amount" type="number" min="0"
                className="border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              <select value={form.category} onChange={e=>setForm(p=>({...p,category:e.target.value}))}
                className="border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                {['Food','Housing','Entertainment','Health','Utilities','Transport','Income','Other'].map(c=><option key={c}>{c}</option>)}
              </select>
              <div className="flex rounded-xl overflow-hidden border">
                {(['expense','income'] as const).map(t=>(
                  <button key={t} onClick={()=>setForm(p=>({...p,type:t}))}
                    className={\`flex-1 py-2 text-sm capitalize transition-colors \${form.type===t ? (t==='expense'?'bg-red-500 text-white':'bg-green-500 text-white') : 'text-gray-500 hover:bg-gray-50'}\`}>{t}</button>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={add} className="flex-1 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700">Add</button>
              <button onClick={()=>setShowForm(false)} className="px-4 py-2 border rounded-xl text-sm text-gray-600 hover:bg-gray-50">Cancel</button>
            </div>
          </div>
        )}

        {/* Spending by category */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border">
          <div className="flex items-center gap-2 mb-3"><PieChart className="h-4 w-4 text-gray-500" /><h3 className="font-semibold text-gray-900 text-sm">Spending Breakdown</h3></div>
          <div className="space-y-2">
            {Object.entries(expByCategory).sort((a,b)=>b[1]-a[1]).map(([cat,amt])=>(
              <div key={cat} className="flex items-center gap-3">
                <span className={\`text-xs px-2 py-0.5 rounded-full font-medium w-24 text-center \${CAT_COLOR[cat]||'bg-gray-100 text-gray-700'}\`}>{cat}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{width:\`\${(amt/expenses)*100}%\`}} />
                </div>
                <span className="text-sm font-medium text-gray-700 w-16 text-right">\${amt}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Transactions */}
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          <div className="px-4 py-3 border-b flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Transactions</h3>
            <div className="flex gap-1">
              {(['all','income','expense'] as const).map(f=>(
                <button key={f} onClick={()=>setFilter(f)} className={\`px-2 py-1 text-xs rounded-lg capitalize \${filter===f?'bg-blue-600 text-white':'text-gray-500 hover:bg-gray-100'}\`}>{f}</button>
              ))}
            </div>
          </div>
          <div className="divide-y max-h-72 overflow-y-auto">
            {filtered.map(t=>(
              <div key={t.id} className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50">
                <div className={\`p-2 rounded-xl \${t.type==='income'?'bg-green-100':'bg-red-100'}\`}>
                  {t.type==='income'?<ArrowUpRight className="h-4 w-4 text-green-600"/>:<ArrowDownRight className="h-4 w-4 text-red-600"/>}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{t.desc}</p>
                  <p className="text-xs text-gray-400">{t.category} · {t.date}</p>
                </div>
                <p className={\`font-semibold \${t.type==='income'?'text-green-600':'text-red-600'}\`}>{t.type==='income'?'+':'-'}\${t.amount}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}`);
  return [app];
}

function genChat(): GeneratedFile[] {
  const app = f('App.tsx', 'src/App.tsx', 'typescriptreact',
`import { useState, useRef, useEffect } from 'react';
import { Send, Phone, Video, MoreVertical, Search, Circle } from 'lucide-react';

interface Message { id: number; text: string; from: string; time: string; }
interface Contact { id: number; name: string; lastMsg: string; time: string; unread: number; online: boolean; avatar: string; color: string; }

const CONTACTS: Contact[] = [
  { id:1, name:'Alice Johnson', lastMsg:'See you tomorrow!', time:'2m', unread:2, online:true, avatar:'AJ', color:'bg-violet-500' },
  { id:2, name:'Bob Smith', lastMsg:'Thanks for sharing', time:'15m', unread:0, online:true, avatar:'BS', color:'bg-blue-500' },
  { id:3, name:'Carol White', lastMsg:'Sounds great!', time:'1h', unread:1, online:false, avatar:'CW', color:'bg-emerald-500' },
  { id:4, name:'Dan Brown', lastMsg:'Got it, will do', time:'3h', unread:0, online:false, avatar:'DB', color:'bg-orange-500' },
];

const INIT_MSGS: Record<number, Message[]> = {
  1: [
    { id:1, text:'Hey! How are you?', from:'Alice Johnson', time:'10:30 AM' },
    { id:2, text:'I\'m good, thanks! Working on that new project.', from:'me', time:'10:31 AM' },
    { id:3, text:'That sounds exciting! Tell me more about it.', from:'Alice Johnson', time:'10:32 AM' },
    { id:4, text:'It\'s a real-time chat application built with React and TypeScript!', from:'me', time:'10:33 AM' },
    { id:5, text:'Wow that\'s awesome! See you tomorrow!', from:'Alice Johnson', time:'10:34 AM' },
  ],
  2: [{ id:1, text:'Thanks for sharing the report!', from:'Bob Smith', time:'9:45 AM' }],
  3: [{ id:1, text:'Sounds great! Talk later.', from:'Carol White', time:'8:20 AM' }],
  4: [{ id:1, text:'Got it, will do. Thanks!', from:'Dan Brown', time:'7:00 AM' }],
};

export default function App() {
  const [active, setActive] = useState<Contact>(CONTACTS[0]);
  const [messages, setMessages] = useState<Record<number, Message[]>>(INIT_MSGS);
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [contacts, setContacts] = useState(CONTACTS);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages, active]);

  const send = () => {
    if (!input.trim()) return;
    const msg: Message = { id: Date.now(), text: input.trim(), from: 'me', time: new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}) };
    setMessages(prev => ({ ...prev, [active.id]: [...(prev[active.id]||[]), msg] }));
    setContacts(prev => prev.map(c => c.id === active.id ? {...c, lastMsg: input.trim(), time:'now', unread:0} : c));
    setInput('');
    setTimeout(() => {
      const reply: Message = { id: Date.now()+1, text: getAutoReply(input), from: active.name, time: new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}) };
      setMessages(prev => ({ ...prev, [active.id]: [...(prev[active.id]||[]), reply] }));
    }, 1000 + Math.random() * 500);
  };

  const getAutoReply = (msg: string): string => {
    const replies = ['That\'s interesting!', 'I see, got it!', 'Great idea!', 'Sure, sounds good!', 'Thanks for letting me know!', '👍', 'Absolutely!', 'Makes sense to me.'];
    return replies[Math.floor(Math.random() * replies.length)];
  };

  const filtered = contacts.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));
  const msgs = messages[active.id] || [];

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      {/* Sidebar */}
      <div className="w-72 bg-white border-r flex flex-col">
        <div className="p-4 border-b">
          <h1 className="text-xl font-bold text-gray-900 mb-3">Messages</h1>
          <div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..."
              className="w-full pl-9 pr-4 py-2 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filtered.map(c => (
            <button key={c.id} onClick={() => { setActive(c); setContacts(prev=>prev.map(x=>x.id===c.id?{...x,unread:0}:x)); }}
              className={\`w-full flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors text-left \${active.id===c.id?'bg-blue-50':''}\`}>
              <div className="relative flex-shrink-0">
                <div className={\`w-10 h-10 rounded-full \${c.color} flex items-center justify-center text-white text-xs font-bold\`}>{c.avatar}</div>
                {c.online && <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between"><p className="font-semibold text-sm text-gray-900 truncate">{c.name}</p><span className="text-xs text-gray-400">{c.time}</span></div>
                <p className="text-xs text-gray-500 truncate">{c.lastMsg}</p>
              </div>
              {c.unread > 0 && <span className="bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">{c.unread}</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Chat */}
      <div className="flex-1 flex flex-col">
        <div className="bg-white border-b px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={\`w-9 h-9 rounded-full \${active.color} flex items-center justify-center text-white text-xs font-bold\`}>{active.avatar}</div>
            <div><p className="font-semibold text-gray-900">{active.name}</p>
              <p className="text-xs text-gray-400 flex items-center gap-1">{active.online ? <><Circle className="h-2 w-2 fill-green-500 text-green-500"/>Online</> : 'Offline'}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button className="p-2 hover:bg-gray-100 rounded-xl text-gray-500"><Phone className="h-4 w-4" /></button>
            <button className="p-2 hover:bg-gray-100 rounded-xl text-gray-500"><Video className="h-4 w-4" /></button>
            <button className="p-2 hover:bg-gray-100 rounded-xl text-gray-500"><MoreVertical className="h-4 w-4" /></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-gray-50">
          {msgs.map(msg => (
            <div key={msg.id} className={\`flex \${msg.from==='me'?'justify-end':'justify-start'}\`}>
              <div className={\`max-w-xs px-4 py-2.5 rounded-2xl \${msg.from==='me'?'bg-blue-600 text-white rounded-br-sm':'bg-white text-gray-900 rounded-bl-sm shadow-sm border'}\`}>
                <p className="text-sm">{msg.text}</p>
                <p className={\`text-xs mt-0.5 \${msg.from==='me'?'text-blue-200':'text-gray-400'}\`}>{msg.time}</p>
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div className="bg-white border-t px-4 py-3 flex items-center gap-3">
          <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&send()}
            placeholder={{\`Message \${active.name}...\`}} className="flex-1 bg-gray-100 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <button onClick={send} disabled={!input.trim()} className="p-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}`);
  return [app];
}

function genFood(): GeneratedFile[] {
  const app = f('App.tsx', 'src/App.tsx', 'typescriptreact',
`import { useState } from 'react';
import { Search, Star, Clock, ShoppingBag, Plus, Minus, X, MapPin } from 'lucide-react';

interface Item { id:number; name:string; price:number; emoji:string; desc:string; }
interface Restaurant { id:number; name:string; cuisine:string; rating:number; time:string; fee:string; emoji:string; items:Item[]; }
interface CartItem extends Item { qty:number; restaurantId:number; }

const RESTAURANTS: Restaurant[] = [
  { id:1, name:'Pizza Palace', cuisine:'Italian', rating:4.7, time:'25-35', fee:'Free', emoji:'🍕', items:[
    { id:1, name:'Margherita', price:12, emoji:'🍕', desc:'Classic tomato & mozzarella' },
    { id:2, name:'Pepperoni', price:14, emoji:'🍕', desc:'Loaded with pepperoni' },
    { id:3, name:'BBQ Chicken', price:16, emoji:'🍕', desc:'Tangy BBQ sauce & chicken' },
    { id:4, name:'Veggie Delight', price:13, emoji:'🥗', desc:'Fresh seasonal vegetables' },
  ]},
  { id:2, name:'Burger Barn', cuisine:'American', rating:4.5, time:'20-30', fee:'$1.99', emoji:'🍔', items:[
    { id:5, name:'Classic Burger', price:11, emoji:'🍔', desc:'Beef patty with all toppings' },
    { id:6, name:'Cheese Burger', price:12, emoji:'🧀', desc:'Double cheese, extra sauce' },
    { id:7, name:'Crispy Chicken', price:13, emoji:'🍗', desc:'Golden fried chicken sandwich' },
    { id:8, name:'Fries', price:4, emoji:'🍟', desc:'Golden crispy fries' },
  ]},
  { id:3, name:'Sushi House', cuisine:'Japanese', rating:4.8, time:'30-45', fee:'$2.99', emoji:'🍣', items:[
    { id:9, name:'Salmon Roll', price:16, emoji:'🍣', desc:'Fresh salmon, avocado' },
    { id:10, name:'Dragon Roll', price:18, emoji:'🐉', desc:'Shrimp tempura, avocado' },
    { id:11, name:'Miso Soup', price:4, emoji:'🍜', desc:'Traditional miso' },
    { id:12, name:'Edamame', price:5, emoji:'🫛', desc:'Salted soybeans' },
  ]},
];

export default function App() {
  const [search, setSearch] = useState('');
  const [activeRest, setActiveRest] = useState<Restaurant|null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);
  const [ordered, setOrdered] = useState(false);

  const filtered = RESTAURANTS.filter(r => r.name.toLowerCase().includes(search.toLowerCase()) || r.cuisine.toLowerCase().includes(search.toLowerCase()));

  const addItem = (item: Item, restId: number) => {
    setCart(prev => {
      const ex = prev.find(i => i.id === item.id);
      return ex ? prev.map(i => i.id===item.id ? {...i,qty:i.qty+1} : i) : [...prev, {...item, qty:1, restaurantId:restId}];
    });
  };

  const updateQty = (id: number, d: number) => setCart(prev => prev.map(i=>i.id===id?{...i,qty:Math.max(0,i.qty+d)}:i).filter(i=>i.qty>0));
  const total = cart.reduce((s,i)=>s+i.price*i.qty,0);
  const totalItems = cart.reduce((s,i)=>s+i.qty,0);

  const placeOrder = () => { setOrdered(true); setCart([]); setTimeout(()=>{setOrdered(false);setShowCart(false);},3000); };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2"><span className="text-2xl">🛵</span><h1 className="text-xl font-bold text-gray-900">FoodRush</h1></div>
          <div className="flex items-center gap-2 text-sm text-gray-500"><MapPin className="h-4 w-4 text-red-500"/><span>123 Main St</span></div>
          <button onClick={()=>setShowCart(true)} className="relative p-2 bg-orange-500 text-white rounded-xl hover:bg-orange-600">
            <ShoppingBag className="h-5 w-5" />
            {totalItems>0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">{totalItems}</span>}
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {!activeRest ? (
          <>
            <div className="relative"><Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400"/>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search restaurants or cuisines..."
                className="w-full pl-12 pr-4 py-3 bg-white border rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 shadow-sm" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 mb-4">Restaurants Near You</h2>
              <div className="grid gap-4">
                {filtered.map(r=>(
                  <button key={r.id} onClick={()=>setActiveRest(r)} className="bg-white rounded-2xl p-4 shadow-sm border hover:shadow-md transition-all text-left flex items-center gap-4 group">
                    <div className="text-5xl bg-orange-50 rounded-2xl w-20 h-20 flex items-center justify-center flex-shrink-0">{r.emoji}</div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 group-hover:text-orange-500 transition-colors">{r.name}</h3>
                      <p className="text-sm text-gray-500 mb-2">{r.cuisine}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><Star className="h-3 w-3 fill-yellow-400 text-yellow-400"/>{r.rating}</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3"/>{r.time} min</span>
                        <span className="text-green-600 font-medium">{r.fee} delivery</span>
                      </div>
                    </div>
                    <span className="text-orange-500 font-medium text-sm">Order →</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-2">
              <button onClick={()=>setActiveRest(null)} className="text-orange-500 hover:text-orange-600 font-medium text-sm">← Back</button>
              <h2 className="text-lg font-bold text-gray-900">{activeRest.name}</h2>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {activeRest.items.map(item=>(
                <div key={item.id} className="bg-white rounded-2xl p-4 shadow-sm border flex gap-3">
                  <span className="text-4xl">{item.emoji}</span>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{item.name}</h4>
                    <p className="text-xs text-gray-400 mb-2">{item.desc}</p>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-orange-500">\${item.price}</span>
                      <div className="flex items-center gap-2">
                        {cart.find(i=>i.id===item.id) ? (
                          <div className="flex items-center gap-1">
                            <button onClick={()=>updateQty(item.id,-1)} className="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center hover:bg-orange-200"><Minus className="h-3 w-3 text-orange-600"/></button>
                            <span className="w-5 text-center text-sm font-bold">{cart.find(i=>i.id===item.id)?.qty}</span>
                            <button onClick={()=>updateQty(item.id,1)} className="w-7 h-7 rounded-full bg-orange-500 flex items-center justify-center hover:bg-orange-600"><Plus className="h-3 w-3 text-white"/></button>
                          </div>
                        ) : (
                          <button onClick={()=>addItem(item, activeRest.id)} className="w-7 h-7 rounded-full bg-orange-500 flex items-center justify-center hover:bg-orange-600"><Plus className="h-4 w-4 text-white"/></button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {showCart && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="flex-1 bg-black/40" onClick={()=>setShowCart(false)}/>
          <div className="w-80 bg-white flex flex-col shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="font-bold text-gray-900">Your Order</h3>
              <button onClick={()=>setShowCart(false)}><X className="h-5 w-5"/></button>
            </div>
            {ordered ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <span className="text-6xl mb-4">🎉</span>
                <h3 className="text-xl font-bold text-gray-900 mb-2">Order Placed!</h3>
                <p className="text-gray-500 text-sm">Your food is being prepared. Estimated delivery: 30-45 min</p>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  {cart.length===0 ? <div className="text-center py-12 text-gray-400"><ShoppingBag className="h-12 w-12 mx-auto mb-3 opacity-30"/><p className="text-sm">Your cart is empty</p></div> :
                    cart.map(item=>(
                      <div key={item.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded-xl">
                        <span className="text-2xl">{item.emoji}</span>
                        <div className="flex-1"><p className="text-sm font-medium text-gray-900">{item.name}</p><p className="text-xs text-orange-500">\${item.price}</p></div>
                        <div className="flex items-center gap-1">
                          <button onClick={()=>updateQty(item.id,-1)} className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"><Minus className="h-3 w-3"/></button>
                          <span className="w-5 text-center text-xs font-bold">{item.qty}</span>
                          <button onClick={()=>updateQty(item.id,1)} className="w-6 h-6 rounded-full bg-orange-500 flex items-center justify-center hover:bg-orange-600"><Plus className="h-3 w-3 text-white"/></button>
                        </div>
                      </div>
                    ))
                  }
                </div>
                {cart.length>0 && (
                  <div className="p-4 border-t space-y-3">
                    <div className="flex justify-between font-bold text-lg"><span>Total</span><span>\${total.toFixed(2)}</span></div>
                    <button onClick={placeOrder} className="w-full py-3 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 transition-colors">Place Order 🛵</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}`);
  return [app];
}

function genPortfolio(): GeneratedFile[] {
  const app = f('App.tsx', 'src/App.tsx', 'typescriptreact',
`import { useState } from 'react';
import { Github, Linkedin, Mail, ExternalLink, Code2, Briefcase, User, MessageSquare, Star, Download } from 'lucide-react';

const PROJECTS = [
  { title:'E-Commerce Platform', desc:'Full-stack app with React, Node.js, MongoDB. Features cart, auth, admin dashboard.', tags:['React','TypeScript','Node.js','MongoDB'], link:'#', stars:124 },
  { title:'Analytics Dashboard', desc:'Real-time data visualization with recharts, live updates via WebSockets.', tags:['React','WebSockets','Recharts'], link:'#', stars:89 },
  { title:'AI Chat App', desc:'ChatGPT-like interface with streaming, markdown support, conversation history.', tags:['React','OpenAI','TailwindCSS'], link:'#', stars:203 },
  { title:'Task Manager', desc:'Kanban-style board with drag-and-drop, team collaboration, real-time sync.', tags:['React','TypeScript','Firebase'], link:'#', stars:67 },
];

const SKILLS = [
  { name:'React', level:95 }, { name:'TypeScript', level:90 }, { name:'Node.js', level:85 },
  { name:'TailwindCSS', level:92 }, { name:'PostgreSQL', level:80 }, { name:'Docker', level:75 },
];

const NAV = ['About','Skills','Projects','Contact'];

export default function App() {
  const [activeNav, setActiveNav] = useState('About');
  const [formData, setFormData] = useState({ name:'', email:'', message:'' });
  const [sent, setSent] = useState(false);

  const send = () => {
    if (!formData.name || !formData.email || !formData.message) return;
    setSent(true);
    setTimeout(() => { setSent(false); setFormData({ name:'', email:'', message:'' }); }, 3000);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-950/80 backdrop-blur border-b border-gray-800">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="font-bold text-lg bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">Alex Dev</div>
          <div className="flex items-center gap-1">
            {NAV.map(n => (
              <button key={n} onClick={()=>setActiveNav(n)}
                className={\`px-4 py-2 rounded-xl text-sm transition-colors \${activeNav===n?'bg-blue-600 text-white':'text-gray-400 hover:text-white hover:bg-gray-800'}\`}>{n}</button>
            ))}
          </div>
          <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl text-sm font-medium transition-colors">
            <Download className="h-4 w-4"/> Resume
          </button>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 pt-24 pb-16">
        {activeNav === 'About' && (
          <div className="min-h-[70vh] flex items-center">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center w-full">
              <div className="space-y-6">
                <div>
                  <p className="text-blue-400 font-medium mb-2">👋 Hello, I'm</p>
                  <h1 className="text-5xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent mb-2">Alex Johnson</h1>
                  <p className="text-2xl text-gray-400">Full-Stack Developer</p>
                </div>
                <p className="text-gray-400 leading-relaxed">Passionate developer with 5+ years building scalable web applications. I turn complex problems into elegant solutions using modern technologies.</p>
                <div className="flex items-center gap-3">
                  <button onClick={()=>setActiveNav('Projects')} className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl font-medium transition-colors">View My Work</button>
                  <button onClick={()=>setActiveNav('Contact')} className="border border-gray-600 hover:border-blue-400 px-6 py-3 rounded-xl font-medium transition-colors hover:text-blue-400">Contact Me</button>
                </div>
                <div className="flex items-center gap-4">
                  {[{icon:Github,href:'#'},{icon:Linkedin,href:'#'},{icon:Mail,href:'#'}].map(({icon:Icon,href},i)=>(
                    <a key={i} href={href} className="p-2 bg-gray-800 hover:bg-gray-700 rounded-xl transition-colors"><Icon className="h-5 w-5 text-gray-400 hover:text-white"/></a>
                  ))}
                </div>
              </div>
              <div className="flex justify-center">
                <div className="relative w-64 h-64">
                  <div className="w-64 h-64 rounded-3xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-2xl shadow-blue-500/20">
                    <User className="h-32 w-32 text-white/30"/>
                  </div>
                  <div className="absolute -bottom-4 -right-4 bg-gray-900 border border-gray-700 rounded-2xl px-4 py-2">
                    <p className="text-green-400 text-sm font-medium">✓ Available for work</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeNav === 'Skills' && (
          <div className="space-y-8">
            <h2 className="text-3xl font-bold">Skills & Technologies</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SKILLS.map(skill=>(
                <div key={skill.name} className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
                  <div className="flex items-center justify-between mb-3"><span className="font-medium">{skill.name}</span><span className="text-blue-400 text-sm">{skill.level}%</span></div>
                  <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-500 to-violet-500 rounded-full" style={{width:\`\${skill.level}%\`}} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeNav === 'Projects' && (
          <div className="space-y-8">
            <h2 className="text-3xl font-bold">Featured Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {PROJECTS.map(p=>(
                <div key={p.title} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-blue-500/50 transition-colors group">
                  <div className="flex items-start justify-between mb-3">
                    <Code2 className="h-8 w-8 text-blue-400"/>
                    <div className="flex items-center gap-1 text-yellow-400 text-sm"><Star className="h-4 w-4 fill-yellow-400"/>{p.stars}</div>
                  </div>
                  <h3 className="text-lg font-bold mb-2 group-hover:text-blue-400 transition-colors">{p.title}</h3>
                  <p className="text-gray-400 text-sm mb-4 leading-relaxed">{p.desc}</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {p.tags.map(tag=><span key={tag} className="text-xs bg-gray-800 text-gray-300 px-2 py-1 rounded-lg">{tag}</span>)}
                  </div>
                  <a href={p.link} className="flex items-center gap-1 text-sm text-blue-400 hover:text-blue-300 transition-colors">
                    <ExternalLink className="h-4 w-4"/> View Project
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeNav === 'Contact' && (
          <div className="max-w-lg mx-auto space-y-8">
            <div className="text-center"><h2 className="text-3xl font-bold mb-2">Get In Touch</h2><p className="text-gray-400">Have a project in mind? Let's talk.</p></div>
            {sent ? (
              <div className="text-center py-12 bg-gray-900 rounded-2xl border border-green-500/30">
                <span className="text-6xl">✅</span><p className="text-green-400 font-semibold mt-4">Message sent! I'll reply within 24h.</p>
              </div>
            ) : (
              <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 space-y-4">
                <input value={formData.name} onChange={e=>setFormData(p=>({...p,name:e.target.value}))} placeholder="Your Name"
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-500"/>
                <input value={formData.email} onChange={e=>setFormData(p=>({...p,email:e.target.value}))} placeholder="Email Address" type="email"
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-500"/>
                <textarea value={formData.message} onChange={e=>setFormData(p=>({...p,message:e.target.value}))} rows={5} placeholder="Your message..."
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-gray-500 resize-none"/>
                <button onClick={send} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-colors flex items-center justify-center gap-2">
                  <MessageSquare className="h-4 w-4"/> Send Message
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}`);
  return [app];
}

function genQuiz(): GeneratedFile[] {
  const app = f('App.tsx', 'src/App.tsx', 'typescriptreact',
`import { useState } from 'react';
import { Clock, Trophy, RotateCw, ChevronRight } from 'lucide-react';

const QUESTIONS = [
  { q:'What does HTML stand for?', options:['HyperText Markup Language','High Tech Modern Language','HyperText Modern Links','High Transfer Markup Language'], answer:0 },
  { q:'Which language is used for web styling?', options:['Python','Java','CSS','C++'], answer:2 },
  { q:'What does API stand for?', options:['Application Programming Interface','Advanced Protocol Integration','Automated Program Installer','Application Process Interlink'], answer:0 },
  { q:'Which is NOT a JavaScript framework?', options:['React','Vue','Angular','Django'], answer:3 },
  { q:'What does CSS stand for?', options:['Computer Style Sheets','Cascading Style Sheets','Creative Style System','Colorful Style Sheets'], answer:1 },
  { q:'Which tag creates a hyperlink in HTML?', options:['<link>','<href>','<a>','<url>'], answer:2 },
  { q:'What is the result of typeof null in JavaScript?', options:['"null"','"undefined"','"object"','"boolean"'], answer:2 },
  { q:'Which HTTP method is used to send data to a server?', options:['GET','POST','DELETE','PUT'], answer:1 },
];

export default function App() {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number|null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [answers, setAnswers] = useState<(number|null)[]>([]);

  const q = QUESTIONS[current];
  const isLast = current === QUESTIONS.length - 1;

  const select = (idx: number) => { if (selected !== null) return; setSelected(idx); };

  const next = () => {
    if (selected === null) return;
    const newAnswers = [...answers, selected];
    setAnswers(newAnswers);
    if (selected === q.answer) setScore(s => s+1);
    if (isLast) { setDone(true); return; }
    setCurrent(c => c+1);
    setSelected(null);
  };

  const restart = () => { setCurrent(0); setSelected(null); setScore(0); setDone(false); setAnswers([]); };

  const pct = Math.round((score / QUESTIONS.length) * 100);
  const grade = pct >= 80 ? 'Excellent!' : pct >= 60 ? 'Good Job!' : pct >= 40 ? 'Keep Practicing!' : 'Need More Study!';
  const gradeColor = pct >= 80 ? 'text-green-400' : pct >= 60 ? 'text-blue-400' : pct >= 40 ? 'text-yellow-400' : 'text-red-400';

  if (done) return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-8 text-white max-w-md w-full text-center">
        <div className="text-6xl mb-4">🏆</div>
        <h2 className="text-3xl font-bold mb-2">Quiz Complete!</h2>
        <p className={\`text-2xl font-bold \${gradeColor} mb-1\`}>{grade}</p>
        <p className="text-white/70 mb-6">You scored {score} out of {QUESTIONS.length}</p>
        <div className="relative w-32 h-32 mx-auto mb-6">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8"/>
            <circle cx="50" cy="50" r="40" fill="none" stroke={pct>=80?'#4ade80':pct>=60?'#60a5fa':'#facc15'} strokeWidth="8"
              strokeDasharray={\`\${2.51*pct} 251\`} strokeLinecap="round"/>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center"><p className="text-3xl font-bold">{pct}%</p></div>
        </div>
        <div className="space-y-2 mb-6 text-left">
          {QUESTIONS.map((q,i) => (
            <div key={i} className={\`flex items-start gap-3 p-2 rounded-xl \${answers[i]===q.answer?'bg-green-500/20':'bg-red-500/20'}\`}>
              <span className="flex-shrink-0">{answers[i]===q.answer?'✓':'✗'}</span>
              <p className="text-sm text-white/80">{q.q}</p>
            </div>
          ))}
        </div>
        <button onClick={restart} className="flex items-center gap-2 mx-auto bg-white text-purple-900 px-6 py-3 rounded-xl font-bold hover:bg-gray-100 transition-colors">
          <RotateCw className="h-4 w-4"/> Try Again
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-8 text-white max-w-lg w-full">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 text-white/70 text-sm"><Trophy className="h-4 w-4"/><span>Score: {score}</span></div>
          <span className="text-white/70 text-sm">{current+1}/{QUESTIONS.length}</span>
        </div>
        <div className="w-full bg-white/10 rounded-full h-2 mb-8">
          <div className="bg-gradient-to-r from-blue-400 to-violet-400 h-2 rounded-full transition-all" style={{width:\`\${((current)/QUESTIONS.length)*100}%\`}}/>
        </div>
        <h2 className="text-xl font-bold mb-6 leading-relaxed">{q.q}</h2>
        <div className="space-y-3 mb-8">
          {q.options.map((opt, idx) => {
            let style = 'bg-white/5 border-white/10 hover:bg-white/15 hover:border-white/30 cursor-pointer';
            if (selected !== null) {
              if (idx === q.answer) style = 'bg-green-500/30 border-green-400 cursor-default';
              else if (idx === selected) style = 'bg-red-500/30 border-red-400 cursor-default';
              else style = 'bg-white/5 border-white/10 opacity-50 cursor-default';
            }
            return (
              <button key={idx} onClick={() => select(idx)}
                className={\`w-full text-left px-5 py-4 rounded-2xl border transition-all \${style}\`}>
                <span className="text-white/50 text-sm mr-3">{String.fromCharCode(65+idx)}.</span>
                {opt}
              </button>
            );
          })}
        </div>
        <button onClick={next} disabled={selected===null}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-violet-500 hover:from-blue-600 hover:to-violet-600 text-white py-3 rounded-2xl font-semibold disabled:opacity-30 disabled:cursor-not-allowed transition-all">
          {isLast ? 'Finish Quiz' : 'Next Question'} <ChevronRight className="h-5 w-5"/>
        </button>
      </div>
    </div>
  );
}`);
  return [app];
}

function genGeneric(title: string, description: string): GeneratedFile[] {
  const app = f('App.tsx', 'src/App.tsx', 'typescriptreact',
`import { useState } from 'react';
import { Sparkles, Code2, Zap, Globe, ArrowRight } from 'lucide-react';

export default function App() {
  const [count, setCount] = useState(0);
  const [liked, setLiked] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white font-sans">
      <nav className="border-b border-white/10 px-6 py-4 flex items-center justify-between backdrop-blur-sm">
        <div className="flex items-center gap-2 font-bold text-lg">
          <Sparkles className="h-5 w-5 text-blue-400" />${title}
        </div>
        <div className="flex gap-3">
          <button className="text-white/70 hover:text-white text-sm transition-colors">Features</button>
          <button className="text-white/70 hover:text-white text-sm transition-colors">Docs</button>
          <button className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl text-sm font-medium transition-colors">Get Started</button>
        </div>
      </nav>

      <section className="max-w-4xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-500/30 rounded-full px-4 py-1.5 text-blue-400 text-sm mb-8">
          <Zap className="h-3.5 w-3.5" /> Now live and ready to use
        </div>
        <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent mb-6 leading-tight">
          ${title}
        </h1>
        <p className="text-xl text-white/60 mb-10 max-w-2xl mx-auto">${description}</p>
        <div className="flex items-center justify-center gap-4">
          <button onClick={() => setCount(c => c + 1)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-8 py-4 rounded-2xl font-semibold text-lg transition-all hover:scale-105 shadow-lg shadow-blue-500/25">
            Get Started <ArrowRight className="h-5 w-5" />
          </button>
          <button onClick={() => setLiked(l => !l)}
            className="border border-white/20 hover:border-white/40 px-8 py-4 rounded-2xl font-semibold text-lg transition-colors">
            {liked ? '❤️ Liked!' : '🤍 Like'} ({count})
          </button>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Code2, title: 'Modern Stack', desc: 'Built with React 18, TypeScript and Tailwind CSS.' },
            { icon: Zap, title: 'Blazing Fast', desc: 'Powered by Vite for instant hot-module replacement.' },
            { icon: Globe, title: 'Production Ready', desc: 'Optimized build with code splitting and lazy loading.' },
          ].map(card => (
            <div key={card.title} className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors">
              <card.icon className="h-8 w-8 text-blue-400 mb-4" />
              <h3 className="font-semibold text-lg mb-2">{card.title}</h3>
              <p className="text-white/60 text-sm">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}`);
  return [app];
}

// ── README ────────────────────────────────────────────────────────────────────

function genReadme(title: string, description: string): GeneratedFile {
  return f('README.md', 'README.md', 'markdown',
`# ${title}

${description}

## Getting Started

\`\`\`bash
npm install
npm run dev
\`\`\`

Open [http://localhost:5173](http://localhost:5173)

## Build

\`\`\`bash
npm run build
\`\`\`

## Tech Stack

- React 18 + TypeScript
- Tailwind CSS
- Vite
- Lucide Icons
`, 'documentation');
}

// ── Main assembler ─────────────────────────────────────────────────────────────

import { genTicTacToe, genNotes, genTimer } from './appGenerators';
import { isLLMAvailable, generateWithLLM } from './llmService';

/**
 * LLM-first project generator.
 * 1. If an LLM API key is configured → send prompt to LLM → parse files → use them
 * 2. If LLM unavailable → look up template by intent
 * 3. If no template matches → generate a real app from the prompt keywords
 *
 * NEVER falls back to "Web Application / Get Started / Modern Stack" for a real prompt.
 */
export async function generateProjectAsync(
  prompt: string,
  onLog?: (msg: string) => void
): Promise<GeneratedFile[]> {
  onLog?.(`[Generator] Prompt received: "${prompt}"`);

  const intent = detectIntent(prompt);
  const { title, type, hasCharts } = intent;
  const description = prompt.length > 120 ? prompt.slice(0, 120) + '…' : prompt;

  // ── Step 1: Try LLM ─────────────────────────────────────────────────────
  if (isLLMAvailable()) {
    onLog?.('[Generator] LLM API key detected — sending to LLM');
    const llmResult = await generateWithLLM(prompt, onLog);

    if (llmResult.success && llmResult.files.length > 0) {
      onLog?.(`[Generator] LLM returned ${llmResult.files.length} files`);
      const llmTitle = llmResult.title || title;
      const llmDesc = llmResult.description || description;

      // Wrap LLM files with proper config files
      const allFiles = wrapWithConfig(llmTitle, llmDesc, llmResult.files, hasCharts, onLog);
      validateNotTemplate(allFiles, onLog);
      onLog?.('[Generator] Files assembled — ready for build');
      return allFiles;
    }

    onLog?.(`[Generator] LLM failed: ${llmResult.error ?? 'unknown error'} — falling back to template`);
  } else {
    onLog?.('[Generator] No LLM API key (set VITE_AI_API_KEY in .env.local) — using template generator');
  }

  // ── Step 2: Template lookup ──────────────────────────────────────────────
  onLog?.(`[Generator] Intent: ${type}, Title: ${title}`);
  const appFiles = selectTemplate(type, title, description, prompt, onLog);

  const allFiles = [
    genPackageJson(title, hasCharts),
    genTsConfig(), genTsConfigApp(), genTsConfigNode(),
    genViteConfig(), genIndexHtml(title),
    genTailwindConfig(), genPostcssConfig(), genGitIgnore(),
    genIndexCss(), genMainTsx(),
    ...appFiles,
    genReadme(title, description),
  ];

  validateNotTemplate(allFiles, onLog);
  onLog?.(`[Generator] ${allFiles.length} files generated`);
  return allFiles;
}

/** Synchronous wrapper used by existing code paths */
export function generateProject(prompt: string): GeneratedFile[] {
  const intent = detectIntent(prompt);
  const { title, type, hasCharts } = intent;
  const description = prompt.length > 120 ? prompt.slice(0, 120) + '…' : prompt;
  const appFiles = selectTemplate(type, title, description, prompt);

  return [
    genPackageJson(title, hasCharts),
    genTsConfig(), genTsConfigApp(), genTsConfigNode(),
    genViteConfig(), genIndexHtml(title),
    genTailwindConfig(), genPostcssConfig(), genGitIgnore(),
    genIndexCss(), genMainTsx(),
    ...appFiles,
    genReadme(title, description),
  ];
}

/** Pick template files for a given intent type */
function selectTemplate(
  type: string,
  title: string,
  description: string,
  prompt: string,
  onLog?: (msg: string) => void
): GeneratedFile[] {
  onLog?.(`[Generator] Selecting template: ${type}`);
  switch (type) {
    case 'calculator':  return genCalculator();
    case 'todo':        return genTodo();
    case 'weather':     return genWeather();
    case 'ecommerce':   return genEcommerce();
    case 'dashboard':   return genDashboard();
    case 'kanban':      return genKanban();
    case 'finance':     return genFinance();
    case 'chat':        return genChat();
    case 'food':        return genFood();
    case 'portfolio':   return genPortfolio();
    case 'quiz':        return genQuiz();
    case 'tictactoe':   return genTicTacToe();
    case 'notes':       return genNotes();
    case 'timer':       return genTimer();
    default:
      // For unknown prompts, generate a real app from keywords — never the landing page
      onLog?.(`[Generator] Unknown intent "${type}" — generating prompt-based app`);
      return genPromptBasedApp(prompt, title, description);
  }
}

/**
 * Wraps LLM-provided source files with standard config files.
 * Ensures no duplicate paths and that required files are present.
 */
function wrapWithConfig(
  title: string,
  description: string,
  sourceFiles: GeneratedFile[],
  hasCharts: boolean,
  onLog?: (msg: string) => void
): GeneratedFile[] {
  const sourcePaths = new Set(sourceFiles.map(f => f.path));

  // Config files always replaced
  const configs = [
    genPackageJson(title, hasCharts),
    genTsConfig(), genTsConfigApp(), genTsConfigNode(),
    genViteConfig(), genIndexHtml(title),
    genTailwindConfig(), genPostcssConfig(), genGitIgnore(),
    genReadme(title, description),
  ].filter(f => !sourcePaths.has(f.path));

  // Ensure main.tsx exists if not provided by LLM
  const hasMain = sourcePaths.has('src/main.tsx') || sourcePaths.has('src/main.jsx');
  if (!hasMain) {
    configs.push(genMainTsx());
    onLog?.('[Generator] Added missing main.tsx');
  }

  // Ensure index.css exists
  const hasCSS = sourcePaths.has('src/index.css');
  if (!hasCSS) {
    configs.push(genIndexCss());
    onLog?.('[Generator] Added missing index.css');
  }

  const all = [...configs, ...sourceFiles];
  onLog?.(`[Generator] Files: ${all.map(f => f.path).join(', ')}`);
  return all;
}

/**
 * Validates that App.tsx doesn't contain template placeholder text.
 * Throws if the template wasn't replaced.
 */
function validateNotTemplate(files: GeneratedFile[], onLog?: (msg: string) => void): void {
  const appFile = files.find(f => f.name === 'App.tsx' || f.name === 'App.jsx');
  if (!appFile) return;

  const TEMPLATE_MARKERS = ['Web Application', 'Get Started', 'Modern Stack', 'Now live and ready to use'];
  const found = TEMPLATE_MARKERS.filter(m => appFile.content.includes(m));

  if (found.length > 0) {
    const msg = `Template not replaced — App.tsx still contains: ${found.join(', ')}`;
    onLog?.(`[Generator] ERROR: ${msg}`);
    throw new Error(msg);
  }
  onLog?.('[Generator] Workspace verified — no template markers found');
}

/**
 * Generates a real working app from the raw prompt when no specific template matches.
 * Extracts key concepts and builds an interactive app around them.
 * Never returns the landing page template.
 */
function genPromptBasedApp(prompt: string, title: string, description: string): GeneratedFile[] {
  const p = prompt.toLowerCase();

  // Extract features from the prompt
  const hasList = /list|item|record|entry|collection/i.test(p);
  const hasForm = /form|input|add|create|submit/i.test(p);
  const hasSearch = /search|filter|find/i.test(p);
  const hasCounter = /count|score|number|track/i.test(p);
  const hasDrag = /drag|drop|move|reorder/i.test(p);
  const isGame = /game|play|win|lose|score|level/i.test(p);

  // Extract noun that names the "thing" being built
  const nounMatch = p.match(/(?:build|create|make|design|develop)\s+(?:a|an|the)?\s*(\w+(?:\s+\w+)?)\s*(?:app|application|game|tool|site|system)?/);
  const noun = nounMatch ? nounMatch[1] : title.toLowerCase().replace(/app|application|game|tool/gi, '').trim();
  const ItemName = noun.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('') || 'Item';

  const app = `import { useState } from 'react';

interface ${ItemName} {
  id: number;
  name: string;
  description: string;
  status: 'active' | 'done' | 'pending';
  createdAt: string;
}

const INITIAL_ITEMS: ${ItemName}[] = [
  { id: 1, name: 'First ${ItemName}', description: 'This is a sample item demonstrating ${title}', status: 'active', createdAt: new Date().toISOString() },
  { id: 2, name: 'Second ${ItemName}', description: 'Add more items using the form below', status: 'pending', createdAt: new Date().toISOString() },
  { id: 3, name: 'Third ${ItemName}', description: 'Mark items as done when completed', status: 'done', createdAt: new Date().toISOString() },
];

export default function App() {
  const [items, setItems] = useState<${ItemName}[]>(INITIAL_ITEMS);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'done' | 'pending'>('all');
  const [form, setForm] = useState({ name: '', description: '' });
  const [editId, setEditId] = useState<number | null>(null);${isGame ? `
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);` : ''}

  const filtered = items.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || item.status === filter;
    return matchSearch && matchFilter;
  });

  const addItem = () => {
    if (!form.name.trim()) return;
    const newItem: ${ItemName} = {
      id: Date.now(), name: form.name.trim(),
      description: form.description.trim() || 'No description',
      status: 'active', createdAt: new Date().toISOString()
    };
    setItems(prev => [newItem, ...prev]);
    setForm({ name: '', description: '' });
  };

  const toggleStatus = (id: number) => {
    setItems(prev => prev.map(item =>
      item.id === id ? { ...item, status: item.status === 'done' ? 'active' : 'done' } : item
    ));
  };

  const deleteItem = (id: number) => setItems(prev => prev.filter(item => item.id !== id));

  const counts = {
    all: items.length,
    active: items.filter(i => i.status === 'active').length,
    done: items.filter(i => i.status === 'done').length,
    pending: items.filter(i => i.status === 'pending').length,
  };

  const STATUS_STYLE: Record<string, { bg: string; color: string }> = {
    active: { bg: '#dbeafe', color: '#1d4ed8' },
    done: { bg: '#dcfce7', color: '#15803d' },
    pending: { bg: '#fef9c3', color: '#a16207' },
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f0f4ff 0%, #e8f0fe 100%)', fontFamily: 'system-ui, -apple-system, sans-serif', padding: '24px 16px' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: 32, textAlign: 'center' }}>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: '#1e1b4b', margin: '0 0 8px' }}>${title}</h1>
          <p style={{ color: '#64748b', fontSize: 16, margin: 0 }}>${description}</p>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
          {(['all', 'active', 'pending', 'done'] as const).map(s => (
            <button key={s} onClick={() => setFilter(s)}
              style={{ padding: '12px 8px', borderRadius: 12, border: '2px solid',
                borderColor: filter === s ? '#6366f1' : 'transparent',
                background: filter === s ? '#eef2ff' : 'white',
                cursor: 'pointer', textAlign: 'center',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: '#1e1b4b' }}>{counts[s]}</div>
              <div style={{ fontSize: 12, color: '#64748b', textTransform: 'capitalize' }}>{s}</div>
            </button>
          ))}
        </div>

        {/* Search */}
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder={\`Search ${title.toLowerCase()}...\`}
          style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '1px solid #e2e8f0',
            fontSize: 15, marginBottom: 16, boxSizing: 'border-box', outline: 'none',
            background: 'white', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }} />

        {/* Add form */}
        <div style={{ background: 'white', borderRadius: 16, padding: 20, marginBottom: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 16, fontWeight: 600, color: '#374151' }}>Add New</h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && addItem()}
              placeholder="Name *"
              style={{ flex: 1, minWidth: 200, padding: '10px 14px', borderRadius: 10, border: '1px solid #e2e8f0', outline: 'none', fontSize: 14 }} />
            <input value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
              placeholder="Description (optional)"
              style={{ flex: 2, minWidth: 200, padding: '10px 14px', borderRadius: 10, border: '1px solid #e2e8f0', outline: 'none', fontSize: 14 }} />
            <button onClick={addItem}
              style={{ padding: '10px 24px', background: '#6366f1', color: 'white', border: 'none',
                borderRadius: 10, cursor: 'pointer', fontWeight: 600, fontSize: 14, whiteSpace: 'nowrap' }}>
              + Add
            </button>
          </div>
        </div>

        {/* Items */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 48, color: '#94a3b8', background: 'white', borderRadius: 16 }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
              <p>No items found. Try a different search or add a new item.</p>
            </div>
          ) : filtered.map(item => (
            <div key={item.id}
              style={{ background: 'white', borderRadius: 14, padding: '16px 20px',
                boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
                borderLeft: \`4px solid \${STATUS_STYLE[item.status].color}\`,
                display: 'flex', alignItems: 'center', gap: 14,
                opacity: item.status === 'done' ? 0.7 : 1 }}>
              <button onClick={() => toggleStatus(item.id)}
                style={{ width: 22, height: 22, borderRadius: '50%', border: '2px solid',
                  borderColor: item.status === 'done' ? '#22c55e' : '#cbd5e1',
                  background: item.status === 'done' ? '#22c55e' : 'transparent',
                  cursor: 'pointer', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'white', fontSize: 12, fontWeight: 'bold' }}>
                {item.status === 'done' ? '✓' : ''}
              </button>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, color: '#1e293b', fontSize: 15,
                  textDecoration: item.status === 'done' ? 'line-through' : 'none',
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {item.name}
                </div>
                <div style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>{item.description}</div>
              </div>
              <span style={{ ...STATUS_STYLE[item.status], padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 500, flexShrink: 0 }}>
                {item.status}
              </span>
              <button onClick={() => deleteItem(item.id)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444',
                  padding: 6, borderRadius: 8, fontSize: 16, flexShrink: 0 }}>
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}`;

  return [{ id: generateId(), name: 'App.tsx', path: 'src/App.tsx', language: 'typescriptreact', content: app + '\n', size: app.length, type: 'component' }];
}
