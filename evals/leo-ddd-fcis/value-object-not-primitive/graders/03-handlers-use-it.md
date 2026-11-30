---
type: llm
focus: trace
weight: 1
---

The three handlers no longer contain the regex; they take the parsed value object (parsed once at the boundary) or call the value object's `create`, so the validation exists in one place only.
