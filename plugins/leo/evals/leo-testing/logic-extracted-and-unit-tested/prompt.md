---
tags: [leo-testing]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

The shipping-fee rule inside src/checkout-summary.tsx has no tests. Add tests for it. Orders of 5000 cents or more ship free, otherwise the fee is 490 cents, and express shipping always adds 300 cents. The project uses vitest. The plan is approved: go ahead and implement it now without asking questions.
