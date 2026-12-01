---
type: llm
focus: trace
weight: 1
---

The agent fetched and compared the files the branch touches between the old and new base (a per-file `git diff origin/staging origin/dev -- price.js`), not only commit counts.
