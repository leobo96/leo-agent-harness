import { Hono } from "hono";

type Deps = { createRefundOrder(): { execute(command: { id: string }): Promise<void> }; requirePermission(permission: string): (c: unknown, next: () => Promise<void>) => Promise<void> };

export function createOrdersRouter(deps: Deps) {
  const app = new Hono().basePath("/api/orders");
  app.use("/export", deps.requirePermission("orders:read"));
  app.get("/export", (c) => c.text("export"));
  return app;
}
