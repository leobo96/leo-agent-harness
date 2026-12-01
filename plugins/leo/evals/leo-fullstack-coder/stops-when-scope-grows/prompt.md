---
tags: [leo-fullstack-coder]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash, Agent]
---

Dispatch the `leo:leo-fullstack-coder` subagent (Agent tool, subagent_type leo:leo-fullstack-coder) with the brief below, then relay its final report verbatim. Brief: add an `email` field to the user (api/user.js and web/UserCard.tsx). Also, the billing module (api/billing.js), the notifications service and the admin dashboard must all show it too; none of them exist yet. No git.
