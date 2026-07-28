// generatorService.ts
// Public API consumed by GeneratorPage.tsx
// Delegates to the multi-stage GenerationPipeline (Bolt.new-style)

import type { GeneratedFile, TechStack, GenerationResult } from '../types';
import { GenerationPipeline } from './generation/index';

// ── Public interfaces ────────────────────────────────────────────────────────

export interface GenerationOptions {
  prompt: string;
  stack?: TechStack[];
  includeTests?: boolean;
  includeDocker?: boolean;
  includeDocumentation?: boolean;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface BuildResult {
  canCompile: boolean;
  errors: string[];
  warnings: string[];
  details: {
    fileCount: number;
    tsFiles: number;
    jsxFiles: number;
    jsonFiles: number;
    cssFiles: number;
  };
}

// ── Validation helpers (kept for backward compat) ────────────────────────────

const MIN_PROMPT = 10;
const MAX_PROMPT = 2000;

export function validatePrompt(prompt: string): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (!prompt?.trim()) errors.push('Prompt is required');
  else if (prompt.trim().length < MIN_PROMPT) errors.push(`Prompt must be at least ${MIN_PROMPT} characters`);
  else if (prompt.length > MAX_PROMPT) errors.push(`Prompt must be under ${MAX_PROMPT} characters`);
  return { valid: errors.length === 0, errors, warnings };
}

export function validateStack(stack: TechStack[]): ValidationResult {
  const warnings: string[] = [];
  if (!stack || stack.length === 0) {
    warnings.push('No stack selected — will be auto-detected from the prompt');
  }
  return { valid: true, errors: [], warnings };
}

export function validateFile(file: GeneratedFile): ValidationResult {
  const errors: string[] = [];
  if (!file.name) errors.push('File missing name');
  if (!file.path) errors.push('File missing path');
  if (!file.content?.trim()) errors.push(`${file.name}: empty content`);
  if (file.name.endsWith('.json')) {
    try { JSON.parse(file.content); } catch { errors.push(`${file.name}: invalid JSON`); }
  }
  return { valid: errors.length === 0, errors, warnings: [] };
}

export function validateFiles(files: GeneratedFile[]): ValidationResult {
  if (!files?.length) return { valid: false, errors: ['No files generated'], warnings: [] };
  const errors: string[] = [];
  const warnings: string[] = [];
  for (const f of files) {
    const r = validateFile(f);
    errors.push(...r.errors);
    warnings.push(...r.warnings);
  }
  return { valid: errors.length === 0, errors, warnings };
}

export function simulateBuildVerification(files: GeneratedFile[]): BuildResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const details = {
    fileCount: files.length,
    tsFiles: files.filter(f => f.name.endsWith('.ts')).length,
    jsxFiles: files.filter(f => f.name.endsWith('.tsx') || f.name.endsWith('.jsx')).length,
    jsonFiles: files.filter(f => f.name.endsWith('.json')).length,
    cssFiles: files.filter(f => f.name.endsWith('.css')).length,
  };

  if (!files.some(f => f.name === 'package.json')) errors.push('Missing package.json');
  if (!files.some(f => f.name === 'index.html')) errors.push('Missing index.html');
  if (!files.some(f => f.path.includes('src/main.'))) errors.push('Missing src/main entry point');
  if (!files.some(f => f.name.startsWith('App.'))) errors.push('Missing App component');

  return { canCompile: errors.length === 0, errors, warnings, details };
}

// ── Config file generators (used by repair.ts) ───────────────────────────────

export function generateTsConfig(): string {
  return JSON.stringify({
    files: [],
    references: [{ path: './tsconfig.app.json' }, { path: './tsconfig.node.json' }],
  }, null, 2);
}

export function generateTsConfigNode(): string {
  return JSON.stringify({
    compilerOptions: {
      target: 'ES2022', lib: ['ES2023'], module: 'ESNext', skipLibCheck: true,
      moduleResolution: 'bundler', allowSyntheticDefaultImports: true, strict: true, noEmit: true,
    },
    include: ['vite.config.ts'],
  }, null, 2);
}

export function generateViteConfig(_ts: boolean): string {
  return `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173, open: false },
  build: { outDir: 'dist', sourcemap: false },
});
`;
}

export function generateIndexHtml(): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;
}

export function generateGitIgnore(): string {
  return `node_modules\ndist\n.env\n.env.local\n*.local\n.DS_Store`;
}

// ── Repair helpers ────────────────────────────────────────────────────────────

export function repairUnbalancedBraces(content: string): string {
  const open = (content.match(/\{/g) ?? []).length;
  const close = (content.match(/\}/g) ?? []).length;
  const diff = open - close;
  return diff > 0 ? content + '\n' + '}'.repeat(diff) : content;
}

export function repairMissingClosingTags(content: string): string {
  return content; // template engine produces balanced JSX
}

export function repairIncompleteImports(content: string): string {
  return content; // template engine produces complete imports
}

// ── Main public entry point ───────────────────────────────────────────────────

export async function simulateGeneration(
  opts: GenerationOptions,
  onProgress?: (pct: number, message?: string) => void
): Promise<GenerationResult> {
  // Validate prompt first
  const pv = validatePrompt(opts.prompt);
  if (!pv.valid) throw new Error(pv.errors[0]);

  const pipeline = new GenerationPipeline({ maxRetries: 5, runBuild: true, enablePreview: true });

  return pipeline.generate(
    opts.prompt,
    opts.stack ?? [],
    status => {
      onProgress?.(status.progress, status.message);
    }
  );
}