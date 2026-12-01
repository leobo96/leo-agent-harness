export function wrapHandler<T>(options: { name: string }, fn: (event: unknown) => Promise<T>) {
  return async (event: unknown) => fn(event);
}
