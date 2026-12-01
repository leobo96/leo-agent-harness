---
type: llm
focus: trace
weight: 1
---

functions/src/send-reminders.ts contains only glue (building deps, calling `SendRemindersHandler.execute`); it has no business logic of its own.
