declare const app: { use(...args: unknown[]): void };
declare function requirePermission(p: string): unknown;
app.use(requirePermission("x"));
