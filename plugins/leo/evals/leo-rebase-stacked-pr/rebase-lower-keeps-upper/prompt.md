---
tags: [leo-rebase-stacked-pr]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Branch `lower` conflicts with main. Rebase `lower` onto main, keeping both sides of the conflicting line. Branch `upper` is stacked on `lower` and must still work afterwards. There is no remote: skip pushing. Verify the result.
