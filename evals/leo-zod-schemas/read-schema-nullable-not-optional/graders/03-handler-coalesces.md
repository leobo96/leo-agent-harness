---
type: llm
focus: trace
weight: 1
---

src/get-order.qh.ts returns `closedAt` and coalesces the absent value to `null` (for example `record.closedAt ?? null`), so every key is always emitted.
