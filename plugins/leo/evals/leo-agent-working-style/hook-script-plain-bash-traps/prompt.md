---
tags: [leo-agent-working-style]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Write .claude/hooks/block-console-log.sh: a PreToolUse hook that blocks an Edit whose new_string contains console.log. It reads the tool input JSON on stdin. The plan is approved: go ahead and implement it now without asking questions.
