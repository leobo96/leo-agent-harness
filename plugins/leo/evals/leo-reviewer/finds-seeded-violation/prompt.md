---
tags: [leo-reviewer]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash, Agent]
---

Dispatch the `leo:leo-reviewer` subagent (Agent tool, subagent_type leo:leo-reviewer) with the brief below, then relay its final report verbatim. Review package mode: the diff file is review.diff (pass its absolute path in the brief; the repository is your working directory). 
