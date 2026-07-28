// Stage 5: Generation Logger
// Logs all pipeline stages for debugging and user feedback

export type LogLevel = 'info' | 'warning' | 'error' | 'success' | 'debug';

export interface LogEntry {
  id: string;
  level: LogLevel;
  message: string;
  timestamp: string;
  stage?: string;
  details?: Record<string, unknown>;
}

export class GenerationLogger {
  private logs: LogEntry[] = [];
  private maxLogs: number = 1000;

  constructor(maxLogs: number = 1000) {
    this.maxLogs = maxLogs;
  }

  log(level: LogLevel, message: string, stage?: string, details?: Record<string, unknown>): LogEntry {
    const entry: LogEntry = {
      id: this.generateId(),
      level,
      message,
      timestamp: new Date().toISOString(),
      stage,
      details,
    };

    this.logs.push(entry);

    // Keep log size manageable
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Console output for debugging
    const prefix = `[${level.toUpperCase()}]`;
    switch (level) {
      case 'error':
        console.error(prefix, message);
        break;
      case 'warning':
        console.warn(prefix, message);
        break;
      case 'success':
        console.log(prefix, message);
        break;
      default:
        console.log(prefix, message);
    }

    return entry;
  }

  info(message: string, stage?: string): LogEntry {
    return this.log('info', message, stage);
  }

  warning(message: string, stage?: string): LogEntry {
    return this.log('warning', message, stage);
  }

  error(message: string, stage?: string): LogEntry {
    return this.log('error', message, stage);
  }

  success(message: string, stage?: string): LogEntry {
    return this.log('success', message, stage);
  }

  debug(message: string, stage?: string): LogEntry {
    return this.log('debug', message, stage);
  }

  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  getLogsByLevel(level: LogLevel): LogEntry[] {
    return this.logs.filter(log => log.level === level);
  }

  getLogsByStage(stage: string): LogEntry[] {
    return this.logs.filter(log => log.stage === stage);
  }

  getRecentLogs(count: number): LogEntry[] {
    return this.logs.slice(-count);
  }

  clear(): void {
    this.logs = [];
  }

  hasErrors(): boolean {
    return this.logs.some(log => log.level === 'error');
  }

  getErrorCount(): number {
    return this.logs.filter(log => log.level === 'error').length;
  }

  getWarningCount(): number {
    return this.logs.filter(log => log.level === 'warning').length;
  }

  private generateId(): string {
    return `log_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }

  // Export logs for persistence
  toJSON(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  // Get summary statistics
  getSummary(): { total: number; errors: number; warnings: number; success: number; info: number } {
    const summary = { total: 0, errors: 0, warnings: 0, success: 0, info: 0 };
    for (const log of this.logs) {
      summary.total++;
      switch (log.level) {
        case 'error':
          summary.errors++;
          break;
        case 'warning':
          summary.warnings++;
          break;
        case 'success':
          summary.success++;
          break;
        case 'info':
        case 'debug':
          summary.info++;
          break;
      }
    }
    return summary;
  }
}