---
tags: [leo-superpowers-fallback]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

The design is approved: retry fetchJson up to 3 times with exponential backoff (100ms, 200ms, 400ms) on network errors only, not on HTTP 4xx. Write the implementation plan as PLAN.md. Do not implement anything. The plan is approved: write it now without asking questions.
