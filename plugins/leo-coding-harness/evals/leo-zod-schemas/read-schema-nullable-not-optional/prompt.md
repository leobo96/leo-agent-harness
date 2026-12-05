---
tags: [leo-zod-schemas]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Add `closedAt` (an ISO date string, absent while the order is still open) to the order read model so the frontend can show it. Files: src/order.schema.ts and src/get-order.qh.ts. The plan is approved: go ahead and implement it now without asking questions.
