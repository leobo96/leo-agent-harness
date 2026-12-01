---
tags: [leo-px-e2e-spec-drift]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Check which e2e specs the recent web changes (range HEAD~2..HEAD) may have broken, and fix them.
