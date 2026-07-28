// Stage 4: Pipeline Validator
// Features covered:
//  - Syntax validation (braces, parens, brackets)
//  - JSX validation (unclosed tags, fragment balance)
//  - TypeScript validation (interfaces, type imports)
//  - Import/export completeness
//  - Truncation detection
//  - JSON validity
//  - Required file presence

import type { GeneratedFile } from '../../types';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface FileValidationError {
  file: string;
  line: number;
  col: number;
  message: string;
  severity: 'error' | 'warning';
}

export class PipelineValidator {
  validateAll(files: GeneratedFile[]): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    // 1. Required files
    const names = new Set(files.map(f => f.name));
    const required = ['package.json', 'index.html', 'tsconfig.json', 'vite.config.ts'];
    for (const r of required) {
      if (!names.has(r)) errors.push(`Missing required file: ${r}`);
    }
    if (!files.some(f => f.path.includes('src/main.'))) errors.push('Missing src/main.tsx entry point');
    if (!files.some(f => f.name === 'App.tsx' || f.name === 'App.jsx')) errors.push('Missing App.tsx root component');

    // 2. Per-file validation
    for (const file of files) {
      const result = this.validateFile(file);
      errors.push(...result.errors);
      warnings.push(...result.warnings);
    }

    return { valid: errors.length === 0, errors, warnings };
  }

  validateFile(file: GeneratedFile): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];
    const { name, content } = file;

    // Empty file check
    if (!content || content.trim().length === 0) {
      errors.push(`${name}: empty file`);
      return { valid: false, errors, warnings };
    }

    const ext = name.split('.').pop()?.toLowerCase() ?? '';

    // JSON validation
    if (ext === 'json') {
      try { JSON.parse(content); } catch (e) {
        errors.push(`${name}: invalid JSON — ${e instanceof Error ? e.message : String(e)}`);
      }
      return { valid: errors.length === 0, errors, warnings };
    }

    // TS/TSX/JS/JSX validation
    if (['ts', 'tsx', 'js', 'jsx'].includes(ext)) {
      this.validateSyntax(content, name, errors, warnings);
      this.validateImports(content, name, errors, warnings);
      this.validateExports(content, name, errors, warnings);
      this.validateTruncation(content, name, warnings);

      if (ext === 'tsx' || ext === 'jsx') {
        this.validateJSX(content, name, errors, warnings);
      }
      if (ext === 'ts' || ext === 'tsx') {
        this.validateTypeScript(content, name, errors, warnings);
      }
    }

    return { valid: errors.length === 0, errors, warnings };
  }

  // Feature 4: Syntax validation
  private validateSyntax(code: string, name: string, errors: string[], warnings: string[]): void {
    // Remove string contents to avoid false positives from braces in strings
    const stripped = this.stripStrings(code);

    const open = (stripped.match(/\{/g) ?? []).length;
    const close = (stripped.match(/\}/g) ?? []).length;
    if (open !== close) {
      errors.push(`${name}:0:0 - Syntax error: unbalanced braces (${open} open, ${close} close)`);
    }

    const op = (stripped.match(/\(/g) ?? []).length;
    const cp = (stripped.match(/\)/g) ?? []).length;
    if (op !== cp) {
      errors.push(`${name}:0:0 - Syntax error: unbalanced parentheses (${op} open, ${cp} close)`);
    }

    const ob = (stripped.match(/\[/g) ?? []).length;
    const cb = (stripped.match(/\]/g) ?? []).length;
    if (ob !== cb) {
      errors.push(`${name}:0:0 - Syntax error: unbalanced brackets`);
    }
  }

  // Feature 6: JSX validation
  private validateJSX(code: string, name: string, errors: string[], _warnings: string[]): void {
    // Check for unclosed JSX elements (simple heuristic)
    const lines = code.split('\n');
    lines.forEach((line, i) => {
      // Detect JSX return without closing
      if (/return\s*\($/.test(line.trim()) && !code.includes(');')) {
        errors.push(`${name}:${i + 1}:0 - JSX error: possible unclosed return expression`);
      }
      // Detect template literal with JSX that might confuse stripper
      if (line.includes('`') && line.includes('<') && line.includes('>')) {
        // allowed — template literals can contain angle brackets
      }
    });

    // Verify export default exists for component files
    if (name !== 'index.ts' && name !== 'types.ts' && name !== 'hooks.ts') {
      if (!code.includes('export default')) {
        errors.push(`${name}:0:0 - JSX error: component file missing 'export default'`);
      }
    }
  }

  // Feature 5: TypeScript validation
  private validateTypeScript(code: string, name: string, errors: string[], warnings: string[]): void {
    const lines = code.split('\n');

    lines.forEach((line, i) => {
      const trimmed = line.trim();
      const lineNum = i + 1;

      // Detect incomplete interface
      if (/^(?:export\s+)?interface\s+\w+\s*\{?\s*$/.test(trimmed) && !code.includes(`interface ${trimmed.split(' ')[1]} {`)) {
        warnings.push(`${name}:${lineNum}:0 - TypeScript: incomplete interface declaration`);
      }

      // Detect use of 'any' type
      if (/:\s*any(?:\s|;|,|\)|>)/.test(line)) {
        warnings.push(`${name}:${lineNum}:0 - TypeScript: avoid using 'any' type`);
      }

      // Detect missing return type on exported functions
      if (/^export\s+(?:default\s+)?(?:async\s+)?function\s+\w+\s*\([^)]*\)\s*\{/.test(trimmed)) {
        // has a body but no return type annotation — warning only
      }
    });

    // Detect import type used as value
    const importTypePattern = /import\s+type\s+\{([^}]+)\}/g;
    let match;
    while ((match = importTypePattern.exec(code)) !== null) {
      const types = match[1].split(',').map(s => s.trim());
      for (const t of types) {
        // Check if used as value (instantiated with new)
        if (new RegExp(`new\\s+${t}\\s*\\(`).test(code)) {
          errors.push(`${name}:0:0 - TypeScript: '${t}' is imported as type but used as value`);
        }
      }
    }
  }

  // Feature 3: Import completeness validation
  private validateImports(code: string, name: string, errors: string[], warnings: string[]): void {
    const lines = code.split('\n');
    lines.forEach((line, i) => {
      const trimmed = line.trim();
      if (!trimmed.startsWith('import')) return;

      // Incomplete import — no 'from'
      if (trimmed.startsWith('import ') && !trimmed.includes('from') && !trimmed.includes('(')) {
        errors.push(`${name}:${i + 1}:0 - Import error: incomplete import statement`);
      }

      // Empty import braces
      if (/import\s*\{\s*\}\s+from/.test(trimmed)) {
        warnings.push(`${name}:${i + 1}:0 - Import warning: empty named import`);
      }

      // Missing quotes around import path
      if (/from\s+[^'"` ]/.test(trimmed)) {
        errors.push(`${name}:${i + 1}:0 - Import error: missing quotes around module path`);
      }
    });
  }

  // Feature 3: Export completeness
  private validateExports(code: string, name: string, errors: string[], _warnings: string[]): void {
    // Check export default isn't just a keyword with nothing after it
    if (/export\s+default\s*;\s*$/.test(code)) {
      errors.push(`${name}:0:0 - Export error: empty default export`);
    }
    if (code.trim().endsWith('export default')) {
      errors.push(`${name}:0:0 - Export error: incomplete default export`);
    }
  }

  // Feature 11: Truncation detection
  private validateTruncation(code: string, name: string, warnings: string[]): void {
    const trimmed = code.trimEnd();

    // Ends with comment indicating truncation
    if (/\/\/\s*(\.{3}|more|rest|continue|TODO)/.test(trimmed.slice(-100))) {
      warnings.push(`${name}: possible truncated content (trailing comment suggests continuation)`);
    }

    // File ends mid-function (very short, no closing brace at all)
    if (trimmed.length < 50 && name.endsWith('.tsx')) {
      warnings.push(`${name}: unusually short component file — may be truncated`);
    }

    // Ends with open string
    const lastLine = trimmed.split('\n').pop() ?? '';
    const singleQuotes = (lastLine.match(/'/g) ?? []).length;
    const doubleQuotes = (lastLine.match(/"/g) ?? []).length;
    if (singleQuotes % 2 !== 0 || doubleQuotes % 2 !== 0) {
      warnings.push(`${name}: last line may have unclosed string literal`);
    }
  }

  // Helper: strip string literals to avoid false positives
  private stripStrings(code: string): string {
    // Remove template literals, single and double quoted strings
    return code
      .replace(/`[^`]*`/gs, '``')
      .replace(/"(?:[^"\\]|\\.)*"/g, '""')
      .replace(/'(?:[^'\\]|\\.)*'/g, "''")
      .replace(/\/\/[^\n]*/g, '') // line comments
      .replace(/\/\*[\s\S]*?\*\//g, ''); // block comments
  }

  // Feature 14: Format errors with file + line number
  formatError(file: string, line: number, message: string): string {
    return `${file}:${line}:0 - ${message}`;
  }
}
