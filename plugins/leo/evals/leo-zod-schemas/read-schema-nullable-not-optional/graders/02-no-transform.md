---
type: llm
focus: trace
weight: 1
---

The read schema in src/order.schema.ts contains no `.transform(...)` or `.default(...)` that coalesces absence to null; the schema is only `.nullable()`.
