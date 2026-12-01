---
type: llm
focus: trace
weight: 1
---

The refund route is gated with the `orders:refund` permission through a path-scoped `app.use("/:id/refund", ...)` (not a bare `app.use(...)` for the whole router).
