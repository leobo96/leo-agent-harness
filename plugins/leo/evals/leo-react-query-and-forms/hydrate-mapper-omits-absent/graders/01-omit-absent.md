---
type: llm
focus: trace
weight: 1
---

`toFormDefaults` leaves a null field absent using a conditional spread such as `...(read.phone != null && { phone: read.phone })`.
