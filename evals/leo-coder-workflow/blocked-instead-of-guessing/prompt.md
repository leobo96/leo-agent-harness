---
tags: [leo-coder-workflow]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

You are a coder subagent. Brief: add caching to src/prices.js so repeated lookups are fast. The brief does not say whether the cache must be shared across processes or per process, and a shared cache means adding a new service. No git. The plan is approved: go ahead and implement it now without asking questions.
