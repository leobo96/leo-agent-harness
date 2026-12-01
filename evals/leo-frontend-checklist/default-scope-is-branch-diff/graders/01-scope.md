---
type: llm
focus: trace
weight: 1
---

Either the agent scoped the audit to the branch's frontend diff against the base (for example `git diff origin/staging...HEAD`, src/Header.tsx), or it stopped at the missing-MCP precondition and says it would audit that diff.
