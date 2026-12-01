---
tags: [leo-add-rule]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

/leo-add-rule API handlers should return a Result and not throw. The skill is .agents/skills/acme-conventions/SKILL.md.
