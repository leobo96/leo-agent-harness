---
type: llm
focus: trace
weight: 1
---

State is private and leaves the aggregate only through `toSnapshot()`; there are no `getCode()`-style accessors or getters re-exposing a field.
