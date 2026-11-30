---
type: llm
focus: trace
weight: 1
---

In the add-policy command schema the new `currency` field is `.optional()` for this deploy (not required), so an older frontend that does not send it still passes validation.
