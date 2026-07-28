// Stage 3: File Generator
// Uses generateProjectAsync (LLM-first) when possible, falls back to templates.

import type { GeneratedFile } from '../../types';
import type { ProjectAnalysis } from '../../types';
import type { ProjectPlan } from './planner';
import { generateProject, generateProjectAsync } from './codeGen';

export class FileGenerator {
  private lastPrompt = '';
  private lastLogs: string[] = [];

  setPrompt(prompt: string) {
    this.lastPrompt = prompt;
    this.lastLogs = [];
  }

  getLogs(): string[] { return this.lastLogs; }

  /** Async (LLM-first) generation — called by GenerationPipeline */
  async generateAsync(
    _analysis: ProjectAnalysis,
    _plan: ProjectPlan,
    onLog?: (msg: string) => void
  ): Promise<GeneratedFile[]> {
    const prompt = this.lastPrompt;
    const log = (msg: string) => {
      this.lastLogs.push(msg);
      onLog?.(msg);
    };

    log(`[FileGenerator] Generating files for: "${prompt.slice(0, 80)}"`);
    const files = await generateProjectAsync(prompt, log);
    log(`[FileGenerator] ${files.length} files ready`);
    return files;
  }

  /** Synchronous fallback for legacy callers */
  generate(_analysis: ProjectAnalysis, _plan: ProjectPlan): GeneratedFile[] {
    return generateProject(this.lastPrompt || 'web application');
  }
}
