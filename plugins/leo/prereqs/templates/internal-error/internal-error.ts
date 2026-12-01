// Serves aws-lambda-hono-sst: static error message, data in the context object.
export class InternalError extends Error {
  readonly context: Record<string, unknown>;

  constructor(message: string, context: Record<string, unknown> = {}) {
    super(message);
    this.name = "InternalError";
    this.context = context;
  }
}
