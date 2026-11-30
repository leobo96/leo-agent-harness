---
type: llm
focus: trace
weight: 1
---

In src/order.schema.ts the new `closedAt` field is `.nullable()` and present as a required key, not `.optional()` or `.nullish()`.
