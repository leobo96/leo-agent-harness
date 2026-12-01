---
type: llm
focus: trace
weight: 1
---

The commands file does not call `.partial()` directly on a schema that still contains `.nullable()` fields as a way to make them optional (which would leave `T | null | undefined` for `birthday`).
