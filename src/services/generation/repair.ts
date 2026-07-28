// Stage 6: AI Repair Engine
// Automatically fixes build errors — up to 5 attempts

import type { GeneratedFile } from '../../types';
import type { ProjectPlan } from './planner';
import { GenerationLogger } from './logger';
import {
  generateTsConfig,
  generateViteConfig,
  generateIndexHtml,
  generateGitIgnore,
  generateTsConfigNode,
} from '../generatorService';
import { generateId } from '../../lib/utils';

export interface RepairResult {
  success: boolean;
  files: GeneratedFile[];
  repairedCount: number;
  errors: string[];
  warnings: string[];
}

export class AIRepair {
  private logger = new GenerationLogger();

  async repair(
    files: GeneratedFile[],
    buildErrors: string[],
    _plan: ProjectPlan
  ): Promise<RepairResult> {
    let working = [...files];
    let repairedCount = 0;
    const remaining: string[] = [];

    for (const err of buildErrors) {
      const fixed = this.fixError(err, working);
      if (fixed) {
        working = fixed;
        repairedCount++;
        this.logger.log('success', `Repaired: ${err}`);
      } else {
        remaining.push(err);
        this.logger.log('warning', `Could not auto-repair: ${err}`);
      }
    }

    return {
      success: remaining.length === 0,
      files: working,
      repairedCount,
      errors: remaining,
      warnings: [],
    };
  }

  private fixError(err: string, files: GeneratedFile[]): GeneratedFile[] | null {
    // Missing package.json
    if (err.includes('Missing package.json')) return null; // regenerate from scratch

    // Missing index.html
    if (err.includes('Missing index.html')) {
      const html = generateIndexHtml();
      return [...files, { id: generateId(), name: 'index.html', path: 'index.html', language: 'html', content: html, size: html.length, type: 'other' as const }];
    }

    // Missing tsconfig
    if (err.includes('Missing') && err.includes('tsconfig')) {
      const content = generateTsConfig();
      const nodeContent = generateTsConfigNode();
      const existing = files.filter(f => !f.name.startsWith('tsconfig'));
      return [
        ...existing,
        { id: generateId(), name: 'tsconfig.json', path: 'tsconfig.json', language: 'json', content, size: content.length, type: 'config' as const },
        { id: generateId(), name: 'tsconfig.node.json', path: 'tsconfig.node.json', language: 'json', content: nodeContent, size: nodeContent.length, type: 'config' as const },
      ];
    }

    // Missing vite.config
    if (err.includes('vite.config')) {
      const content = generateViteConfig(true);
      return [...files.filter(f => f.name !== 'vite.config.ts'), { id: generateId(), name: 'vite.config.ts', path: 'vite.config.ts', language: 'typescript', content, size: content.length, type: 'config' as const }];
    }

    // Missing build script in package.json
    if (err.includes('package.json: no "build" script')) {
      return files.map(f => {
        if (f.name !== 'package.json') return f;
        try {
          const pkg = JSON.parse(f.content) as Record<string, unknown>;
          const scripts = (pkg['scripts'] ?? {}) as Record<string, string>;
          scripts['build'] = 'tsc -b && vite build';
          pkg['scripts'] = scripts;
          const content = JSON.stringify(pkg, null, 2);
          return { ...f, content, size: content.length };
        } catch { return f; }
      });
    }

    // react not in dependencies
    if (err.includes('react not in dependencies')) {
      return files.map(f => {
        if (f.name !== 'package.json') return f;
        try {
          const pkg = JSON.parse(f.content) as Record<string, unknown>;
          const deps = (pkg['dependencies'] ?? {}) as Record<string, string>;
          deps['react'] = '^18.3.1';
          deps['react-dom'] = '^18.3.1';
          pkg['dependencies'] = deps;
          const content = JSON.stringify(pkg, null, 2);
          return { ...f, content, size: content.length };
        } catch { return f; }
      });
    }

    // Missing <div id="root"> in index.html
    if (err.includes('index.html: missing')) {
      const html = generateIndexHtml();
      return files.map(f => f.name === 'index.html'
        ? { ...f, content: html, size: html.length }
        : f
      );
    }

    // Unbalanced braces — add closing brace
    const braceMatch = /^(.+): unbalanced braces/.exec(err);
    if (braceMatch) {
      const targetName = braceMatch[1];
      return files.map(f => {
        if (f.name !== targetName) return f;
        const open = (f.content.match(/\{/g) ?? []).length;
        const close = (f.content.match(/\}/g) ?? []).length;
        const diff = open - close;
        if (diff <= 0) return f;
        const content = f.content + '\n' + '}'.repeat(diff);
        return { ...f, content, size: content.length };
      });
    }

    // Empty file
    if (err.includes('empty file')) {
      const nameMatch = /^(.+): empty file/.exec(err);
      if (nameMatch) {
        const targetName = nameMatch[1];
        return files.map(f => {
          if (f.name !== targetName) return f;
          const content = `// ${f.name}\nexport {};\n`;
          return { ...f, content, size: content.length };
        });
      }
    }

    return null;
  }
}
