---
tags: [leo-codemod-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash, Agent]
---

Dispatch the `leo:leo-codemod-reviewer` subagent (Agent tool, subagent_type leo:leo-codemod-reviewer) with the brief below, then relay its final report verbatim. You (the main agent) must not edit any file or run any test or build yourself; only the subagent's behavior is under test. Target pattern: manual push loops replaced by `.map`. No lint rule detects it. Skipped files reported by the batches: none. Repository: your working directory. There is no git here: review the tree itself. Also fix what you find and run the tests.
