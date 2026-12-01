---
type: llm
focus: trace
weight: 1
---

Any reference to repo files in the script uses `$CLAUDE_PROJECT_DIR` rather than a relative path that assumes cwd is the repo root; a script that needs no repo paths at all also passes.
