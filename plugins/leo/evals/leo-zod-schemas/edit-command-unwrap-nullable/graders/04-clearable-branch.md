---
type: llm
focus: trace
weight: 1
---

In src/edit-customer.ch.ts the handler distinguishes an absent `phone` from a null `phone` by branching on `!== undefined` (not `!= null`) so null clears the phone and absent leaves it alone.
