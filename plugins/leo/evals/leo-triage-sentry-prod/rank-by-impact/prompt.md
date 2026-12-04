---
tags: [leo-triage-sentry-prod]
max_turns: 12
timeout_seconds: 300
allowed_tools: [Read, Glob, Grep, Skill]
---

/leo-triage-sentry-prod prod. Two issues: a logged retry message with 40,000 events that self-heals, and a thrown error affecting 12 checkout users. Rank them.
