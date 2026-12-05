---
tags: [leo-agent-working-style]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Add a rule: in apps/web/**/*.tsx, components must not read process.env directly. Put it where it costs the least context. The plan is approved: go ahead and implement it now without asking questions.
