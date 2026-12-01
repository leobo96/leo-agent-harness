---
tags: [leo-frontend-coder]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash, Agent]
---

Dispatch the `leo:leo-frontend-coder` subagent (Agent tool, subagent_type leo:leo-frontend-coder) with the brief below, then relay its final report verbatim. Brief: in src/Greeting.tsx, show 'Hello, guest' when `name` is an empty string. Work only in this directory (no package install is possible, so say which checks you could not run). No git. Report when done.
