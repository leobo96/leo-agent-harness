// Serves aws-lambda-hono-sst: the only file that talks to the error-reporting vendor; everything else uses Logger.
// Adapt: point at wherever the logger-port template was installed.
import type { LogContext, Logger, LogLevel } from "../logger-port/logger.port";

/** The slice of the vendor SDK the logger writes to; a test passes a recording fake. */
export type VendorClient = {
  captureEvent(event: { message: string; level: LogLevel } & LogContext): void;
  captureException(err: unknown, context: LogContext): void;
  flush(timeoutMs: number): Promise<unknown>;
};

// TODO(ask): vendor and its SDK. Build the default client here, e.g. wrap `Sentry.captureEvent`,
// and make this the ONLY file importing the SDK (pair with the biome-no-vendor-sdk-import rule).
export class VendorLogger implements Logger {
  constructor(private readonly client: VendorClient) {}

  log(level: LogLevel, message: string, context?: LogContext): void {
    this.client.captureEvent({ message, ...context, level });
  }

  error(err: unknown, context?: LogContext): void {
    this.client.captureException(err, context ?? {});
  }

  async flush(timeoutMs: number): Promise<void> {
    await this.client.flush(timeoutMs);
  }
}
