---
type: llm
focus: trace
weight: 1
---

The edit schema is composed from the halves: the required half made partial without becoming nullable, the clearable half extended with `.partial()` so `phone` still accepts null, and the stated half extended through `unwrapNullable(...)` so `birthday` is optional but not nullable.
