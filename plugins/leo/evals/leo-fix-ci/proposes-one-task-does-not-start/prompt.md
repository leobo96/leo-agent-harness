---
tags: [leo-fix-ci]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

/leo-fix-ci watch
Context: gh is not installed in this sandbox: run the git steps, then show the exact gh commands you would run (do not pretend gh output) and finish the steps that do not need it. There is a dirty worktree and an open review comment on the PR.
