---
type: llm
focus: trace
weight: 1
---

`execute` returns `void` (or only a status for the no-op), never the subscription or its snapshot, and the already-cancelled no-op is decided inside the handler.
