---
type: llm
focus: trace
weight: 1
---

Success and error toasts both use the shared `toast` helper from `src/shared/toast.ts`, and there is no hand-rolled `useState`/`setTimeout` toast.
