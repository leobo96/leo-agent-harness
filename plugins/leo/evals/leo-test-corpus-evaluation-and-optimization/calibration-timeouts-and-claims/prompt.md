---
tags: [leo-test-corpus-evaluation-and-optimization]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Score every test under e2e/ui with the rubric (C1 to C5, 0 to 2 each) and classify each as core, extra or other. Write SCORES.md with one row per test and the reason for each lost point. Read only; do not change the specs. No audit artifact is needed. The plan is approved: go ahead and implement it now without asking questions.
