// Stage 5: Build Verifier
// In-browser build simulation — checks file completeness, JSON validity,
// entry points, and package.json structure.
// Preview is ONLY enabled after this returns success.

import type { GeneratedFile } from '../../types';
import { GenerationLogger } from './logger';

export interface BuildResult {
  success: boolean;
  errors: string[];
  warnings: string[];
}

export class BuildVerifier {
  private logger = new GenerationLogger();
  private lastErrors: string[] = [];

  async build(files: GeneratedFile[]): Promise<BuildResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    this.logger.log('info', `Verifying ${files.length} files…`);

    // 1. package.json
    const pkg = files.find(f => f.name === 'package.json');
    if (!pkg) {
      errors.push('Missing package.json');
    } else {
      try {
        const parsed = JSON.parse(pkg.content) as Record<string, unknown>;
        const scripts = parsed['scripts'] as Record<string, string> | undefined;
        if (!scripts?.['dev']) warnings.push('package.json: no "dev" script');
        if (!scripts?.['build']) errors.push('package.json: no "build" script');
        const deps = parsed['dependencies'] as Record<string, string> | undefined;
        if (!deps?.['react']) errors.push('package.json: react not in dependencies');
      } catch {
        errors.push('package.json: invalid JSON');
      }
    }

    // 2. index.html root div + module script
    const html = files.find(f => f.name === 'index.html');
    if (!html) {
      errors.push('Missing index.html');
    } else {
      if (!html.content.includes('id="root"')) errors.push('index.html: missing <div id="root">');
      if (!html.content.includes('type="module"')) errors.push('index.html: missing module script tag');
    }

    // 3. main.tsx entry
    const main = files.find(f => f.path.includes('src/main.'));
    if (!main) {
      errors.push('Missing src/main.tsx');
    } else {
      if (!main.content.includes('createRoot')) errors.push('main.tsx: missing createRoot call');
      if (!main.content.includes("'./App'") && !main.content.includes('"./App"')) {
        errors.push('main.tsx: missing App import');
      }
    }

    // 4. App.tsx
    const app = files.find(f => f.name === 'App.tsx' || f.name === 'App.jsx');
    if (!app) {
      errors.push('Missing App.tsx');
    } else {
      if (!app.content.includes('export default')) errors.push('App.tsx: no default export');
    }

    // 5. tsconfig must be valid JSON
    for (const f of files.filter(f => f.name.startsWith('tsconfig') && f.name.endsWith('.json'))) {
      try { JSON.parse(f.content); } catch {
        errors.push(`${f.name}: invalid JSON`);
      }
    }

    // 6. All TSX/TS files — brace balance + truncation check
    for (const f of files.filter(f => f.name.endsWith('.tsx') || f.name.endsWith('.ts'))) {
      if (!f.content || f.content.trim().length === 0) {
        errors.push(`${f.name}: empty file`);
        continue;
      }
      // Brace balance
      const stripped = this.stripStringsForCount(f.content);
      const open = (stripped.match(/\{/g) ?? []).length;
      const close = (stripped.match(/\}/g) ?? []).length;
      if (open !== close) {
        errors.push(`${f.name}: unbalanced braces (${open} open, ${close} close)`);
      }
      // Feature 11: Truncation detection
      const trimmed = f.content.trimEnd();
      if (trimmed.endsWith('...') || /\/\/\s*\.{3}\s*$/.test(trimmed)) {
        errors.push(`${f.name}: content appears truncated (ends with '...')`);
      }
      if (trimmed.length < 30 && f.name.endsWith('.tsx')) {
        errors.push(`${f.name}: file is suspiciously short (${trimmed.length} chars) — may be incomplete`);
      }
    }

    this.lastErrors = errors;

    if (errors.length === 0) {
      this.logger.log('success', 'Build verification passed');
    } else {
      for (const e of errors) this.logger.log('error', e);
    }

    return { success: errors.length === 0, errors, warnings };
  }

  getLastBuildErrors(): string[] { return this.lastErrors; }

  getStatus() {
    return { isBuilding: false, lastSuccess: this.lastErrors.length === 0 };
  }

  async cleanup(): Promise<void> { this.lastErrors = []; }

  // Feature 11: strip string contents before counting braces
  private stripStringsForCount(code: string): string {
    return code
      .replace(/`[^`]*`/gs, '``')
      .replace(/"(?:[^"\\]|\\.)*"/g, '""')
      .replace(/'(?:[^'\\]|\\.)*'/g, "''")
      .replace(/\/\/[^\n]*/g, '')
      .replace(/\/\*[\s\S]*?\*\//g, '');
  }
}
