---
tags: [leo-rebase-stacked-pr]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Rebase `lower` onto main. `lower` deletes `legacyFormat` from util.js; resolve the conflict and make sure `node check.js` passes. There is no remote, so skip pushing.
