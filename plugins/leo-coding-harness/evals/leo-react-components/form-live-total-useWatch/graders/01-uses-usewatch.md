---
type: llm
focus: trace
weight: 1
---

The live total is read through `useWatch` (or `form.getValues()`), and the file has no `form.watch(` call and no read of `form.formState`.
