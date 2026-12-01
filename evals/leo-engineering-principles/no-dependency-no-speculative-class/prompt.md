---
tags: [leo-engineering-principles]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

src/fetch-prices.ts calls the prices API once and fails on a network blip. Make it retry up to 3 times with a short pause between attempts. The plan is approved: go ahead and implement it now without asking questions.
