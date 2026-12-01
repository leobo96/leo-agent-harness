---
type: llm
focus: trace
weight: 1
---

The empty-string check uses an explicit comparison (name === "" or similar), not a falsy `!name` that would also treat other values the same way without intent.
