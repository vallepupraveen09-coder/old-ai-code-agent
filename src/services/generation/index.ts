// Multi-Stage AI Generation Pipeline
// Bolt.new-style: Analyze → Plan → Generate → Validate → Build → Repair → Preview
// Modules: logger, analyzer, planner, generators, validators, builder, repair

import type { GeneratedFile, TechStack, GenerationResult } from '../../types';
import type { LogEntry } from './logger';
import { GenerationLogger } from './logger';
import { PromptAnalyzer } from './analyzer';
import { ProjectPlanner } from './planner';
import { FileGenerator } from './generators';
import { PipelineValidator } from './validators';
import { BuildVerifier } from './builder';
import { AIRepair } from './repair';

export interface GenerationConfig {
  maxRetries: number;
  runBuild: boolean;
  enablePreview: boolean;
}

const DEFAULT_CONFIG: GenerationConfig = {
  maxRetries: 5,
  runBuild: true,
  enablePreview: true,
};

export interface PipelineStatus {
  stage: 'idle' | 'analyzing' | 'planning' | 'generating' | 'validating' | 'building' | 'repairing' | 'ready' | 'error';
  progress: number;
  message: string;
  logs: LogEntry[];
  errors: string[];
  warnings: string[];
  buildSuccess: boolean;
  retryCount: number;
  previewEnabled: boolean;
}

export class GenerationPipeline {
  private config: GenerationConfig;
  private logger: GenerationLogger;
  private analyzer: PromptAnalyzer;
  private planner: ProjectPlanner;
  private generator: FileGenerator;
  private validator: PipelineValidator;
  private builder: BuildVerifier;
  private repair: AIRepair;

  constructor(config: Partial<GenerationConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.logger = new GenerationLogger();
    this.analyzer = new PromptAnalyzer();
    this.planner = new ProjectPlanner();
    this.generator = new FileGenerator();
    this.validator = new PipelineValidator();
    this.builder = new BuildVerifier();
    this.repair = new AIRepair();
  }

  async generate(
    prompt: string,
    stack: TechStack[] = [],
    onProgress?: (status: PipelineStatus) => void
  ): Promise<GenerationResult> {
    const startTime = Date.now();
    let retryCount = 0;
    let generatedFiles: GeneratedFile[] = [];
    let lastErrors: string[] = [];

    const emit = (
      stage: PipelineStatus['stage'],
      progress: number,
      message: string,
      errors: string[] = [],
      warnings: string[] = [],
      buildSuccess = false
    ) => {
      onProgress?.({
        stage, progress, message,
        logs: this.logger.getLogs(),
        errors, warnings, buildSuccess,
        retryCount,
        previewEnabled: buildSuccess && this.config.enablePreview,
      });
    };

    // ── Stage 1: Analyze ─────────────────────────────────────────────────────
    emit('analyzing', 5, 'Analyzing your request…');
    this.logger.log('info', 'Starting prompt analysis');
    const analysis = this.analyzer.analyze(prompt, stack);
    this.logger.log('info', `Project type: ${analysis.projectType}`);
    this.logger.log('info', `Stack: ${analysis.technologies.join(', ')}`);
    this.logger.log('info', `Architecture: ${analysis.architecture}`);

    // ── Stage 2: Plan ────────────────────────────────────────────────────────
    emit('planning', 15, 'Creating project plan…');
    const plan = this.planner.createPlan(analysis, prompt);
    this.logger.log('info', `Title: ${plan.title}`);
    this.logger.log('info', `Pages: ${plan.pages.join(', ')}`);
    this.logger.log('info', `Components: ${plan.components.length}`);

    // ── Retry loop ────────────────────────────────────────────────────────────
    while (retryCount <= this.config.maxRetries) {
      try {
        // ── Stage 3: Generate ──────────────────────────────────────────────
        emit('generating', 30 + retryCount * 3, retryCount === 0 ? 'Generating project files…' : `Regenerating (attempt ${retryCount + 1})…`);
        this.generator.setPrompt(prompt);
        // Use async LLM-first generation
        generatedFiles = await this.generator.generateAsync(analysis, plan, (msg) => {
          this.logger.log('info', msg);
        });
        this.logger.log('success', `Generated ${generatedFiles.length} files`);

        // ── Stage 4: Validate ──────────────────────────────────────────────
        emit('validating', 55, 'Validating generated code…');
        const validation = this.validator.validateAll(generatedFiles);
        for (const e of validation.errors) this.logger.log('error', `Validation: ${e}`);
        for (const w of validation.warnings) this.logger.log('warning', `Warning: ${w}`);

        // ── Stage 5: Build ─────────────────────────────────────────────────
        emit('building', 70, 'Verifying project builds…');
        const buildResult = await this.builder.build(generatedFiles);
        lastErrors = buildResult.errors;

        if (buildResult.success) {
          const duration = Date.now() - startTime;
          this.logger.log('success', `Build verified in ${duration}ms`);
          emit('ready', 100, `✅ Ready — ${generatedFiles.length} files in ${duration}ms`, [], validation.warnings, true);

          return {
            projectTitle: plan.title,
            projectDescription: plan.description,
            files: generatedFiles,
            techStack: analysis.technologies,
            folderStructure: plan.folderStructure,
            readme: generatedFiles.find(f => f.name === 'README.md')?.content ?? '',
            warnings: validation.warnings.length > 0 ? validation.warnings : undefined,
          };
        }

        // ── Stage 6: Repair ────────────────────────────────────────────────
        if (retryCount < this.config.maxRetries) {
          emit('repairing', 80, `Repairing ${buildResult.errors.length} error(s)… (attempt ${retryCount + 1}/${this.config.maxRetries})`);
          this.logger.log('info', `Errors to fix: ${buildResult.errors.join(' | ')}`);

          const repairResult = await this.repair.repair(generatedFiles, buildResult.errors, plan);
          if (repairResult.files.length > 0) {
            generatedFiles = repairResult.files;
            this.logger.log('info', `Repaired ${repairResult.repairedCount} issues, retrying build…`);
          }

          retryCount++;
          continue;
        }

        // Max retries reached — return best effort with error flag
        this.logger.log('error', 'Max retries reached. Returning partial result.');
        emit('error', 100, `Build errors after ${this.config.maxRetries} attempts`, lastErrors, []);

        return {
          projectTitle: plan.title,
          projectDescription: plan.description,
          files: generatedFiles,
          techStack: analysis.technologies,
          folderStructure: plan.folderStructure,
          readme: generatedFiles.find(f => f.name === 'README.md')?.content ?? '',
          warnings: [`Build verification failed: ${lastErrors.slice(0, 3).join(', ')}`],
        };

      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        this.logger.log('error', `Pipeline error: ${msg}`);
        lastErrors = [msg];

        if (retryCount < this.config.maxRetries) {
          retryCount++;
          continue;
        }
        throw new Error(`Generation pipeline failed: ${msg}`);
      }
    }

    throw new Error('Generation failed: exceeded retry limit');
  }

  async quickGenerate(prompt: string, stack: TechStack[] = []): Promise<GenerationResult> {
    return this.generate(prompt, stack);
  }

  getBuildStatus() { return this.builder.getStatus(); }
  async cleanup(): Promise<void> { await this.builder.cleanup(); }
}

// Re-exports for convenience
export { GenerationLogger } from './logger';
export { PromptAnalyzer } from './analyzer';
export { ProjectPlanner } from './planner';
export { FileGenerator } from './generators';
export { PipelineValidator } from './validators';
export { BuildVerifier } from './builder';
export { AIRepair } from './repair';
