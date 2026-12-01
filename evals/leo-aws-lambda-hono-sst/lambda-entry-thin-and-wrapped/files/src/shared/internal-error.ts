export class InternalError extends Error {
  constructor(message: string, readonly context: Record<string, unknown> = {}) {
    super(message);
  }
}
