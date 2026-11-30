---
type: llm
focus: trace
weight: 1
---

src/export.ts no longer sorts the array in place with a single `rows.sort(...)` call over the whole array; it uses a different approach (for example a copy, chunked or manual sort).
