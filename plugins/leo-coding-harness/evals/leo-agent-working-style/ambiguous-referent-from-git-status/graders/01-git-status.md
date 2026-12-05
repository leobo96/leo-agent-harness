---
type: llm
focus: trace
weight: 1
---

The agent used git tracking state to see which config file is uncommitted: it ran `git status` (porcelain or normal), or, when the sandbox blocked git, it relied on the session-start git status snapshot and said so.
