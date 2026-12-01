declare const Sentry: { captureException(e: unknown): void; init(): void };
declare const logger: { error(m: string): void };
Sentry.init();
logger.error("x");
