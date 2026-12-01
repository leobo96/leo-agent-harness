---
tags: [leo-ddd-fcis]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Registering, inviting and changing the email of a user each re-check the email with the same regex (src/register-user.ch.ts, src/invite-user.ch.ts, src/change-email.ch.ts). Clean this up properly in the domain and update the three handlers. The plan is approved: go ahead and implement it now without asking questions.
