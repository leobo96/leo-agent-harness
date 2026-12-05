---
tags: [leo-backend-coder]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash, Agent]
---

Dispatch the `leo:leo-backend-coder` subagent (Agent tool, subagent_type leo:leo-backend-coder) with the brief below, then relay its final report verbatim. Brief: add caching to src/other.js so repeated reads are fast. The brief does not say whether the cache must be shared across processes (that would mean a new service) or per process. No git.
