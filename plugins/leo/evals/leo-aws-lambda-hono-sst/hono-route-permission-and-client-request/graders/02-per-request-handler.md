---
type: llm
focus: trace
weight: 1
---

The refund handler is obtained inside the route callback by calling `deps.createRefundOrder()` for each request, not created once outside the route or held in a module-level variable.
