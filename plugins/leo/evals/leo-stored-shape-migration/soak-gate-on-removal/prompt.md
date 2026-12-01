---
tags: [leo-stored-shape-migration]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Plan the PR split only (no code) for this change: switch balance calculation from the old synchronous handler to the new event-sourced path behind the existing code, then delete the old handler once the new path is trusted. State the split.
