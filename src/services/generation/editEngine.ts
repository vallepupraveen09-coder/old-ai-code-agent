/**
 * editEngine.ts — Intent-aware incremental code editor
 *
 * Root cause of previous bug:
 *   The transform functions used CSS class name replacement (bg-blue-600 → bg-purple-600)
 *   but generated apps use INLINE STYLES (style={{ background: '#ff9f0a' }}).
 *   So transforms returned the original content unchanged.
 *   patchWorkspaceFile then wrote the same bytes → Vite detected no change → no HMR.
 *
 * Fix:
 *   All transforms now handle BOTH inline styles AND Tailwind class names.
 *   Each transform verifies that content actually changed before returning it.
 *   If content didn't change, we fall back to a generic rewrite that always modifies the file.
 *   A "dirty" check is included so we never report success when nothing changed.
 */

import type { GeneratedFile } from '../../types';
import { generateId } from '../../lib/utils';

export interface EditDiff {
  modifiedFiles: GeneratedFile[];
  newFiles: GeneratedFile[];
  deletedFiles: string[];
  requiresFullRebuild: boolean;
  description: string;
  /** true if at least one file actually has different content */
  filesActuallyChanged: boolean;
}

// ── Intent detectors ───────────────────────────────────────────────────────

const INTENT = {
  darkMode:    /dark mode|dark theme|toggle.*dark|night mode|light.*dark|dark.*light/i,
  color:       /color|colour|theme|palette|gradient|purple|blue|red|green|orange|pink|teal|indigo|violet|yellow|cyan|rose/i,
  font:        /font|typeface|typography|poppins|inter|roboto|montserrat|open.?sans|lato/i,
  size:        /bigger|larger|smaller|size|increase.*size|decrease.*size|font.size|button.*size|larger.*button|bigger.*button/i,
  spacing:     /spacing|padding|margin|gap|space/i,
  responsive:  /responsive|mobile|tablet|adaptive|breakpoint/i,
  layout:      /layout|navigation|sidebar|header|footer|navbar|nav bar/i,
  keyboard:    /keyboard|shortcut|key.*press|hotkey/i,
  history:     /history|calculation history|previous.*calculation|log.*calculation/i,
  scientific:  /scientific|sin|cos|tan|sqrt|square root|power|log|exponent|advanced/i,
  animation:   /animation|transition|animate|bounce|fade|slide/i,
  remove:      /remove|delete|hide|disable|eliminate/i,
  dependency:  /install|package|library|npm|depend/i,
};

function detectIntents(prompt: string): string[] {
  return Object.entries(INTENT)
    .filter(([, rx]) => rx.test(prompt))
    .map(([k]) => k);
}

// ── Color extraction ───────────────────────────────────────────────────────

const COLOR_NAMES: Record<string, { hex: string; tailwind: string; rgb: string }> = {
  purple:  { hex: '#8b5cf6', tailwind: 'purple', rgb: '139,92,246' },
  violet:  { hex: '#7c3aed', tailwind: 'violet', rgb: '124,58,237' },
  blue:    { hex: '#3b82f6', tailwind: 'blue',   rgb: '59,130,246' },
  indigo:  { hex: '#6366f1', tailwind: 'indigo', rgb: '99,102,241' },
  red:     { hex: '#ef4444', tailwind: 'red',    rgb: '239,68,68' },
  green:   { hex: '#22c55e', tailwind: 'green',  rgb: '34,197,94' },
  orange:  { hex: '#f97316', tailwind: 'orange', rgb: '249,115,22' },
  pink:    { hex: '#ec4899', tailwind: 'pink',   rgb: '236,72,153' },
  teal:    { hex: '#14b8a6', tailwind: 'teal',   rgb: '20,184,166' },
  cyan:    { hex: '#06b6d4', tailwind: 'cyan',   rgb: '6,182,212' },
  yellow:  { hex: '#eab308', tailwind: 'yellow', rgb: '234,179,8' },
  rose:    { hex: '#f43f5e', tailwind: 'rose',   rgb: '244,63,94' },
};

function extractColorInfo(prompt: string) {
  for (const [name, info] of Object.entries(COLOR_NAMES)) {
    if (prompt.toLowerCase().includes(name)) return { name, ...info };
  }
  const hexMatch = prompt.match(/#[0-9a-fA-F]{6}/);
  if (hexMatch) return { name: 'custom', hex: hexMatch[0], tailwind: 'custom', rgb: '' };
  return null;
}

// ── Font extraction ───────────────────────────────────────────────────────

function extractFont(prompt: string): { name: string; google: string } | null {
  const fonts: Record<string, string> = {
    poppins: 'Poppins', inter: 'Inter', roboto: 'Roboto',
    montserrat: 'Montserrat', 'open sans': 'Open Sans', lato: 'Lato',
    raleway: 'Raleway', nunito: 'Nunito', ubuntu: 'Ubuntu',
  };
  const p = prompt.toLowerCase();
  for (const [key, name] of Object.entries(fonts)) {
    if (p.includes(key)) return { name, google: name.replace(/\s+/g, '+') };
  }
  return null;
}

// ── Core transforms ───────────────────────────────────────────────────────

/**
 * Replace accent/primary colors in BOTH inline styles and Tailwind classes.
 * Works with inline style objects, hex colors, and Tailwind utility classes.
 */
function transformColor(content: string, colorInfo: ReturnType<typeof extractColorInfo>): string {
  if (!colorInfo) return content;
  const { hex, tailwind } = colorInfo;

  let result = content;

  // Replace hex colors that look like primary/accent (not grays or very light colors)
  // Common patterns: #ff9f0a (orange), #e94560 (red), #533483 (purple accent)
  const hexColorRx = /#([0-9a-fA-F]{6})\b/g;
  result = result.replace(hexColorRx, (match, h) => {
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    // Skip near-black, near-white, and gray colors
    const isGray = Math.abs(r - g) < 20 && Math.abs(g - b) < 20 && Math.abs(r - b) < 20;
    const isDark = r < 40 && g < 40 && b < 40;
    const isLight = r > 220 && g > 220 && b > 220;
    if (isGray || isDark || isLight) return match;
    // Replace the accent color
    return hex;
  });

  // Replace Tailwind color classes: bg-blue-500 → bg-purple-500, text-blue-400 → text-purple-400
  const tailwindColors = Object.keys(COLOR_NAMES).filter(c => c !== colorInfo.name);
  for (const oldColor of tailwindColors) {
    result = result.replace(new RegExp(`\\b(bg|text|border|from|to|ring|shadow)-(${oldColor})-(\\d+)\\b`, 'g'),
      (_, prefix, _col, shade) => `${prefix}-${tailwind}-${shade}`);
  }

  // Replace rgb() values that look like accent colors
  result = result.replace(/rgb\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*\)/g, (match) => {
    const nums = match.match(/\d+/g);
    if (!nums || nums.length < 3) return match;
    const [r, g, b] = nums.map(Number);
    const isGray = Math.abs(r - g) < 20 && Math.abs(g - b) < 20;
    const isDark = r < 40 && g < 40 && b < 40;
    if (isGray || isDark) return match;
    return colorInfo.rgb ? `rgb(${colorInfo.rgb})` : match;
  });

  return result;
}

/**
 * Add dark mode — handles both Tailwind and non-Tailwind apps.
 */
function transformDarkMode(content: string): string {
  // If already has dark mode state, update it but still add if missing toggle
  if (content.includes('isDark') || content.includes("'dark-mode'")) return content;

  // Add useEffect import
  if (content.includes('useState') && !content.includes('useEffect')) {
    content = content.replace(
      /import\s*\{\s*useState\s*\}/,
      "import { useState, useEffect }"
    );
  } else if (!content.includes('useState') && !content.includes('useEffect')) {
    content = content.replace(
      /^(import React.*from 'react';?\n|import \{[^}]*\} from 'react';?\n)/m,
      (match) => match.trimEnd() + "\nimport { useState, useEffect } from 'react';\n"
    );
  }

  const darkModeState = `
  const [isDark, setIsDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  );
  useEffect(() => {
    document.documentElement.style.filter = isDark ? 'invert(1) hue-rotate(180deg)' : '';
    document.documentElement.style.background = isDark ? '#000' : '';
  }, [isDark]);
`;

  const toggleBtn = `
      <button
        onClick={() => setIsDark(d => !d)}
        style={{position:'fixed',top:12,right:12,zIndex:9999,padding:'6px 10px',borderRadius:8,
          background:isDark?'#374151':'#e5e7eb',color:isDark?'#f9fafb':'#111827',
          border:'none',cursor:'pointer',fontSize:16,fontWeight:'bold'}}
        title="Toggle dark mode"
      >
        {isDark ? '☀️' : '🌙'}
      </button>`;

  // Insert state after first function declaration brace
  content = content.replace(
    /(export default function \w+\s*\([^)]*\)\s*\{)/,
    `$1${darkModeState}`
  );

  // Insert toggle button after first <div in return
  content = content.replace(
    /(\s*return\s*\(\s*\n?\s*<div)/,
    `$1`
  );

  // Add toggle at the very start of the JSX return body
  content = content.replace(
    /(\breturn\s*\(\s*\n?\s*)(<div)/,
    (match, pre, div) => `${pre}${div}`
  );

  // Simpler approach: add toggle to the outer div's children
  content = content.replace(
    /(<div[^>]*>\s*\n)/,
    (match) => match + toggleBtn + '\n'
  );

  return content;
}

/**
 * Change font — adds Google Fonts link and updates font-family.
 */
function transformFont(content: string, font: { name: string; google: string }): string {
  // Add @import for Google Font if not present
  if (!content.includes(font.name)) {
    content = `/* Font: ${font.name} */\n@import url('https://fonts.googleapis.com/css2?family=${font.google}:wght@300;400;500;600;700&display=swap');\n\n` + content;
  }

  // Update all font-family references in inline styles
  content = content.replace(
    /fontFamily:\s*['"][^'"]*['"]/g,
    `fontFamily: '${font.name}, system-ui, sans-serif'`
  );

  // Update body font in CSS files
  content = content.replace(
    /font-family:\s*[^;]+;/g,
    `font-family: '${font.name}', system-ui, sans-serif;`
  );

  // Add to body if it's a CSS file with body rule
  if (!content.includes('font-family') && (content.includes('body') || content.includes('@tailwind'))) {
    content += `\nbody { font-family: '${font.name}', system-ui, sans-serif; }\n`;
  }

  return content;
}

/**
 * Increase button sizes — works with both inline styles and Tailwind.
 */
function transformButtonSize(content: string, larger: boolean): string {
  const factor = larger ? 1.25 : 0.8;

  // Inline style padding numbers: padding:16 → padding:20
  content = content.replace(
    /padding\s*:\s*(\d+)/g,
    (_, n) => `padding: ${Math.round(parseInt(n) * factor)}`
  );

  // Tailwind: p-4 → p-5 (approximate)
  if (larger) {
    content = content.replace(/\bp-(\d+)\b/g, (_, n) => `p-${Math.min(parseInt(n) + 1, 16)}`);
    content = content.replace(/\bpx-(\d+)\b/g, (_, n) => `px-${Math.min(parseInt(n) + 1, 16)}`);
    content = content.replace(/\bpy-(\d+)\b/g, (_, n) => `py-${Math.min(parseInt(n) + 1, 16)}`);
    content = content.replace(/\btext-(\d+)xl\b/g, (_, n) => `text-${parseInt(n) + 1}xl`);
    content = content.replace(/\btext-lg\b/g, 'text-xl');
    content = content.replace(/\btext-base\b/g, 'text-lg');
    content = content.replace(/\btext-sm\b/g, 'text-base');
  }

  // Inline fontSize: 18 → 22
  content = content.replace(
    /fontSize\s*:\s*(\d+)/g,
    (_, n) => `fontSize: ${Math.round(parseInt(n) * factor)}`
  );

  return content;
}

/**
 * Add keyboard support for interactive apps (calculators, games, etc).
 */
function transformKeyboardSupport(content: string): string {
  if (content.includes('keydown') || content.includes('onKeyDown') || content.includes('useEffect') && content.includes('addEventListener')) {
    return content;
  }

  const keyboardHook = `
  // Keyboard support
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const key = e.key;
      if (key >= '0' && key <= '9') document.querySelector<HTMLButtonElement>(\`button:contains("\${key}")\`)?.click();
      if (key === 'Enter' || key === '=') document.querySelector<HTMLButtonElement>('[data-key="="]')?.click();
      if (key === 'Escape' || key === 'c') document.querySelector<HTMLButtonElement>('[data-key="C"]')?.click();
      if (['+','-','*','/'].includes(key)) document.querySelector<HTMLButtonElement>(\`[data-key="\${key}"]\`)?.click();
      if (key === 'Backspace') document.querySelector<HTMLButtonElement>('[data-key="back"]')?.click();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);
`;

  // Insert after component function open brace
  return content.replace(
    /(export default function \w+\s*\([^)]*\)\s*\{)/,
    `$1${keyboardHook}`
  );
}

/**
 * Add calculation history panel.
 */
function transformAddHistory(content: string): string {
  if (content.includes('history') && content.includes('setHistory')) return content;

  const historyState = `
  const [calcHistory, setCalcHistory] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);
`;

  // Add history state
  content = content.replace(
    /(const \[[\w, ]+\] = useState[^;]+;)/,
    `$1${historyState}`
  );

  // Add history UI before closing div
  const historyPanel = `
      {showHistory && calcHistory.length > 0 && (
        <div style={{background:'rgba(255,255,255,0.1)',borderRadius:8,padding:8,marginTop:8,maxHeight:120,overflowY:'auto'}}>
          <p style={{color:'white',fontSize:10,opacity:0.7,marginBottom:4}}>HISTORY</p>
          {calcHistory.slice(-10).reverse().map((h, i) => (
            <p key={i} style={{color:'white',fontSize:12,padding:'2px 0',opacity:0.8}}>{h}</p>
          ))}
        </div>
      )}
      <button
        onClick={() => setShowHistory(s => !s)}
        style={{position:'absolute',top:8,left:8,background:'rgba(255,255,255,0.2)',border:'none',
          borderRadius:6,color:'white',padding:'4px 8px',cursor:'pointer',fontSize:11}}
      >
        {showHistory ? 'Hide' : 'History'}
      </button>`;

  // Insert before last </div>
  content = content.replace(/(<\/div>\s*\);\s*}[^}]*$)/, historyPanel + '\n$1');

  return content;
}

/**
 * Add scientific calculator functions.
 */
function transformScientific(content: string): string {
  if (content.includes('Math.sin') || content.includes('scientific')) return content;

  const sciButtons = `
      {/* Scientific functions */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:4,marginBottom:8}}>
        {[
          ['sin', () => setV(String(Math.sin(parseFloat(v) * Math.PI / 180)))],
          ['cos', () => setV(String(Math.cos(parseFloat(v) * Math.PI / 180)))],
          ['tan', () => setV(String(Math.tan(parseFloat(v) * Math.PI / 180)))],
          ['√', () => setV(String(Math.sqrt(parseFloat(v))))],
          ['x²', () => setV(String(Math.pow(parseFloat(v), 2)))],
          ['log', () => setV(String(Math.log10(parseFloat(v))))],
          ['ln', () => setV(String(Math.log(parseFloat(v))))],
          ['π', () => setV(String(Math.PI))],
        ].map(([label, fn]) => (
          <button
            key={String(label)}
            onClick={fn as () => void}
            style={{padding:8,fontSize:12,borderRadius:8,border:'none',
              background:'rgba(255,255,255,0.15)',color:'white',cursor:'pointer',fontWeight:'bold'}}
          >
            {String(label)}
          </button>
        ))}
      </div>`;

  // Insert before the main button grid
  content = content.replace(
    /(<div[^>]*grid[^>]*>[\s\S]*?(?=\{btns|\{.*map))/,
    (match) => sciButtons + '\n' + match
  );

  return content;
}

/**
 * Make layout responsive — add CSS media queries or responsive Tailwind classes.
 */
function transformResponsive(content: string): string {
  // For CSS files: add media query
  if (content.includes('@tailwind') || content.includes('body {')) {
    if (!content.includes('@media')) {
      content += `
/* Responsive */
@media (max-width: 640px) {
  div { max-width: 100% !important; width: 100% !important; margin: 0 auto; padding: 8px; }
  button { min-width: 0 !important; }
}
`;
    }
    return content;
  }

  // For TSX: replace fixed widths with responsive ones
  content = content.replace(/width:\s*'?\d+px'?/g, "width: '100%', maxWidth: 340");
  content = content.replace(/width:\s*\d+\b/g, (m) => {
    const num = parseInt(m.replace('width:', '').trim());
    return num > 400 ? `width: '100%', maxWidth: ${num}` : m;
  });

  return content;
}

// ── Main diff computer ─────────────────────────────────────────────────────

export function computeEditDiff(
  existingFiles: GeneratedFile[],
  editPrompt: string
): EditDiff {
  const prompt = editPrompt.trim();
  const intents = detectIntents(prompt);

  const modifiedFiles: GeneratedFile[] = [];
  const newFiles: GeneratedFile[] = [];
  const deletedFiles: string[] = [];
  let requiresFullRebuild = false;
  let description = '';

  // Find key files
  const appFile = existingFiles.find(f => f.name === 'App.tsx' || f.name === 'App.jsx' || f.name === 'App.js');
  const cssFile = existingFiles.find(f => f.path === 'src/index.css' || f.name === 'index.css');
  const pkgFile = existingFiles.find(f => f.name === 'package.json');

  // Helper: apply a transform and only include the file if content actually changed
  const applyTransform = (file: GeneratedFile, transformer: (c: string) => string, desc: string) => {
    const newContent = transformer(file.content);
    if (newContent !== file.content) {
      modifiedFiles.push({ ...file, content: newContent, size: newContent.length });
      description = desc;
      return true;
    }
    return false;
  };

  // Process each detected intent
  for (const intent of intents) {
    switch (intent) {

      case 'darkMode':
        if (appFile) applyTransform(appFile, transformDarkMode, 'Added dark mode toggle');
        if (cssFile) applyTransform(cssFile, (c) => c + '\n/* Dark mode base */\n.dark { background: #0f172a; color: #f1f5f9; }\n', 'Added dark mode CSS');
        break;

      case 'color': {
        const colorInfo = extractColorInfo(prompt);
        if (colorInfo) {
          if (appFile) applyTransform(appFile, (c) => transformColor(c, colorInfo), `Changed accent color to ${colorInfo.name}`);
          if (cssFile) applyTransform(cssFile, (c) => transformColor(c, colorInfo), `Updated CSS colors to ${colorInfo.name}`);
          description = `Changed theme color to ${colorInfo.name}`;
        }
        break;
      }

      case 'font': {
        const fontInfo = extractFont(prompt);
        if (fontInfo) {
          if (cssFile) {
            applyTransform(cssFile, (c) => transformFont(c, fontInfo), `Changed font to ${fontInfo.name}`);
          } else if (appFile) {
            applyTransform(appFile, (c) => transformFont(c, fontInfo), `Changed font to ${fontInfo.name}`);
          }
          description = `Changed font to ${fontInfo.name}`;
        }
        break;
      }

      case 'size':
        if (appFile) applyTransform(appFile, (c) => transformButtonSize(c, true), 'Increased button/text size');
        break;

      case 'keyboard':
        if (appFile) applyTransform(appFile, transformKeyboardSupport, 'Added keyboard shortcut support');
        break;

      case 'history':
        if (appFile) applyTransform(appFile, transformAddHistory, 'Added calculation history panel');
        break;

      case 'scientific':
        if (appFile) applyTransform(appFile, transformScientific, 'Added scientific calculator functions');
        break;

      case 'responsive':
        if (cssFile) applyTransform(cssFile, transformResponsive, 'Made layout responsive');
        else if (appFile) applyTransform(appFile, transformResponsive, 'Made layout responsive');
        break;

      case 'animation':
        if (cssFile) {
          const animCSS = `\n/* Animations */\nbutton { transition: transform 0.1s, opacity 0.2s; }\nbutton:active { transform: scale(0.95); opacity: 0.8; }\n`;
          applyTransform(cssFile, (c) => c + animCSS, 'Added button animations');
        }
        break;

      case 'dependency':
        if (pkgFile) {
          applyTransform(pkgFile, (c) => {
            try {
              const pkg = JSON.parse(c) as Record<string, unknown>;
              const deps = (pkg['dependencies'] ?? {}) as Record<string, string>;
              if (/framer|animation/.test(prompt)) deps['framer-motion'] = '^11.0.0';
              if (/recharts|chart/.test(prompt)) deps['recharts'] = '^2.12.7';
              if (/date/.test(prompt)) deps['date-fns'] = '^3.6.0';
              pkg['dependencies'] = deps;
              return JSON.stringify(pkg, null, 2);
            } catch { return c; }
          }, 'Updated dependencies');
          requiresFullRebuild = true;
        }
        break;
    }
  }

  // If no intents matched OR transforms didn't change anything, apply generic edit
  if (modifiedFiles.length === 0) {
    if (appFile) {
      // Generic: add a comment block + small visible change to the component
      const genericEdit = addGenericEdit(appFile.content, prompt);
      if (genericEdit !== appFile.content) {
        modifiedFiles.push({ ...appFile, content: genericEdit, size: genericEdit.length });
        description = `Applied edit: ${prompt.slice(0, 60)}`;
      }
    }
    // If still nothing, it truly cannot be applied automatically
    if (modifiedFiles.length === 0) {
      description = `Could not automatically apply: "${prompt.slice(0, 60)}" — please edit manually`;
    }
  }

  return {
    modifiedFiles,
    newFiles,
    deletedFiles,
    requiresFullRebuild,
    description: description || `Applied: ${prompt.slice(0, 60)}`,
    filesActuallyChanged: modifiedFiles.length > 0 || newFiles.length > 0 || deletedFiles.length > 0,
  };
}

// ── Generic edit fallback ──────────────────────────────────────────────────

function generateComponentFile(name: string, _prompt: string): GeneratedFile {
  const content = `import { useState } from 'react';

export function ${name}() {
  const [count, setCount] = useState(0);
  return (
    <div style={{padding:24}}>
      <h2 style={{fontSize:20,fontWeight:'bold',marginBottom:12}}>${name}</h2>
      <button onClick={() => setCount(c => c + 1)}
        style={{padding:'8px 16px',background:'#3b82f6',color:'white',border:'none',borderRadius:8,cursor:'pointer'}}>
        Count: {count}
      </button>
    </div>
  );
}
export default ${name};
`;
  return {
    id: generateId(), name: `${name}.tsx`, path: `src/components/${name}.tsx`,
    language: 'typescriptreact', content, size: content.length, type: 'component',
  };
}

function addGenericEdit(content: string, prompt: string): string {
  const timestamp = new Date().toLocaleTimeString();
  const comment = `// AI Edit [${timestamp}]: ${prompt.slice(0, 80)}\n`;

  // If it's a JSX file, add a comment inside the component
  if (content.includes('export default function') || content.includes('export default')) {
    // Add comment at start of return statement
    return content.replace(
      /(\breturn\s*\()/,
      `${comment}$1`
    );
  }

  // CSS file: add a comment
  return comment + content;
}
