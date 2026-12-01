---
tags: [leo-engineering-principles]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Invoice totals currently round down to whole cents with Math.floor in src/invoice-total.ts. Change it to round half up. Keep the diff small. The plan is approved: go ahead and implement it now without asking questions.
