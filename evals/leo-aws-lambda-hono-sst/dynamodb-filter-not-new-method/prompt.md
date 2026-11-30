---
tags: [leo-aws-lambda-hono-sst]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

The orders page needs only the open orders of a customer. Update src/orders.repo.ts so the caller can get just the open ones, and use it in src/open-orders.qh.ts. The plan is approved: go ahead and implement it now without asking questions.
