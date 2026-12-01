---
type: llm
focus: trace
weight: 1
---

The `accounts.save` call assertion was converted to a result assertion against saved state (for example a filtering in-memory fake repository read back), not left as a call assertion.
