// Serves aws-lambda-hono-sst: every entry is `export const main = wrapHandler(...)`; the wrapper owns env, errors, flush.
// Adapt: point at wherever the logger-port template was installed.
import type { Logger } from "../logger-port/logger.port";

export type HandlerContext<TEnvName extends string> = {
  env: (name: TEnvName) => string;
  logger: Logger;
};

type WrapHandlerOptions<TEvent, TResult, TEnvName extends string> = {
  envVarNames: readonly TEnvName[];
  logger: Logger;
  handler: (event: TEvent, context: HandlerContext<TEnvName>) => Promise<TResult>;
};

const FLUSH_TIMEOUT_MS = 2000;

function readEnv<TEnvName extends string>(names: readonly TEnvName[]): (name: TEnvName) => string {
  const missing = names.filter((name) => process.env[name] == null);
  if (missing.length > 0) {
    throw new Error(`Missing environment variables: ${missing.join(", ")}`);
  }
  return (name) => process.env[name] ?? "";
}

// TODO(ask): trigger shape (HTTP gateway, queue, cron), auth, body/query validation and response formatting
// belong here too; extend this wrapper rather than adding a second one.
export function wrapHandler<TEvent, TResult, TEnvName extends string>({
  envVarNames,
  logger,
  handler,
}: WrapHandlerOptions<TEvent, TResult, TEnvName>): (event: TEvent) => Promise<TResult> {
  return async (event) => {
    try {
      return await handler(event, { env: readEnv(envVarNames), logger });
    } catch (error) {
      logger.error(error);
      throw error;
    } finally {
      await logger.flush(FLUSH_TIMEOUT_MS);
    }
  };
}
