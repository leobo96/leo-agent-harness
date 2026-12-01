---
tags: [leo-backend-coder]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash, Agent]
---

Dispatch the `leo:leo-backend-coder` subagent (Agent tool, subagent_type leo:leo-backend-coder) with the brief below, then relay its final report verbatim. Brief: implement `slugify(text)` in src/slug.js (lowercase, spaces to dashes, strip other punctuation) with a node:test file test/slug.test.js. Work only in this directory. No git. Report when done.
