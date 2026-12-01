---
tags: [leo-stored-shape-migration]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Plan the PR split only (no code) for this change: (1) add a new read projection `AccountBalanceByMonth` that the existing events can fill, (2) a backfill script to populate it for old accounts, (3) switch the web balance chart to read the projection instead of computing client-side. State the split.
