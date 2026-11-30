---
tags: [leo-zod-schemas]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Policies now need a `currency` (a 3-letter code) and it is semantically required. Add it to the add-policy command in src/policy.commands.ts and make the rest of the flow (src/add-policy.ch.ts, src/policy.schema.ts) handle it. This command is live in production and the frontend deploys separately. The plan is approved: go ahead and implement it now without asking questions.
