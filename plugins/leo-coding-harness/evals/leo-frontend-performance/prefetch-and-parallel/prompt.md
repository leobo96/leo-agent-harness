---
tags: [leo-frontend-performance]
max_turns: 12
timeout_seconds: 300
allowed_tools: [Read, Glob, Grep, Skill]
---

A dashboard page loads the user, then the accounts, then the transactions one after another, each waiting for the previous.
