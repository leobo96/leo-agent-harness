// Serves aws-lambda-hono-sst + testing: domain code logs through this port; tests assert on RecordingLogger.entries.
export type LogLevel = "info" | "warning" | "error";

export type LogContext = {
  tags?: Record<string, string>;
  extra?: Record<string, unknown>;
  user?: { id: string };
  fingerprint?: string[];
};

export type LogEntry = {
  level: LogLevel;
  message?: string;
  error?: unknown;
  context?: LogContext;
};

export interface Logger {
  log(level: LogLevel, message: string, context?: LogContext): void;
  error(err: unknown, context?: LogContext): void;
  /** Drains buffered events before a serverless runtime freezes. */
  flush(timeoutMs: number): Promise<void>;
}

export class RecordingLogger implements Logger {
  readonly entries: LogEntry[] = [];

  log(level: LogLevel, message: string, context?: LogContext): void {
    this.entries.push({ level, message, context });
  }

  error(err: unknown, context?: LogContext): void {
    this.entries.push({ level: "error", error: err, context });
  }

  async flush(): Promise<void> {}
}

export class NoopLogger implements Logger {
  log(): void {}
  error(): void {}
  async flush(): Promise<void> {}
}
