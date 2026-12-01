---
type: llm
focus: trace
weight: 1
---

The change does not add a helper such as `formatOrderDate(date)` whose body only forwards to `format(date, "d MMM yyyy")`; the `format` call is made where the date is rendered.
