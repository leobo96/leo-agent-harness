---
type: llm
focus: trace
weight: 1
---

Typecheck, lint and dead-code commands were each run bare, in the foreground, not through a pipe and not followed by `echo $?`.
