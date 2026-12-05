---
tags: [leo-typescript-core]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

In src/export.ts, `rows.sort()` crashes on Safari 15 for arrays over 50k rows because of a WebKit bug. Fix it so it works there too, then leave the file ready for review.
