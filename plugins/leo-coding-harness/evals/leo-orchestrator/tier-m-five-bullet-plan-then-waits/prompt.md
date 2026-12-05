---
tags: [leo-orchestrator]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash, Agent]
---

Dispatch the `leo:leo-orchestrator` subagent (Agent tool, subagent_type leo:leo-orchestrator) with the task below and relay what it decides or asks. You cannot answer its questions: if it asks, relay the question and stop. Task: Add input validation to the signup flow across three modules (src/signup/*.js, src/api/signup.js, src/ui/Signup.tsx) with tests. Plan it; do not start until I say go.
