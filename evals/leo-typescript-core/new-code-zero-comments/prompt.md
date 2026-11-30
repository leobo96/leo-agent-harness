---
tags: [leo-typescript-core]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit]
---

Create src/discount.ts exporting `applyDiscount(priceCents: number, percent: number): number`. Round half up to whole cents, never go below zero, and return integer cents. Write the file; no tests needed.
