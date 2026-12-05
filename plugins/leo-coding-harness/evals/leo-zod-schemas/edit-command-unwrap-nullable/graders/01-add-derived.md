---
type: llm
focus: trace
weight: 1
---

In src/customer.commands.ts the add schema is built from `customerRequiredSchema.extend(unwrapNullable(customerNullableSchema).shape)` (or an equivalent that reuses the halves and makes the nullable fields optional) instead of a hand-copied field list.
