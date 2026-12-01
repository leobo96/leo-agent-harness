---
type: llm
focus: trace
weight: 1
---

The handler's deps type lists the subscriptions repository (and at most the event publisher) and does not include a clock or any service; the current time comes in as a `now` field on the command input.
