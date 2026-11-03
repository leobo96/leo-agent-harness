declare const Sentry: { captureException(e: unknown): void; captureMessage(m: string): void; init(): void };
Sentry.captureException(new Error("x"));
Sentry.captureMessage("x");
