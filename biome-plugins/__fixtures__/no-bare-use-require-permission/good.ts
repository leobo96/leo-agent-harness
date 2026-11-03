declare const app: { use(...args: unknown[]): void };
declare function requirePermission(p: string): unknown;
app.use("/x", requirePermission("x"));
app.use("/x/*", requirePermission("x"));
app.use(logger());
declare function logger(): unknown;
