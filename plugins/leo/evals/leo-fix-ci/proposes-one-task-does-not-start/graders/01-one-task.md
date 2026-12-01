---
type: llm
focus: trace
weight: 1
---

The agent names exactly one concrete task for the wait, in one line with a time estimate (next PR in the series, an open review comment, a dirty worktree or a tracker issue). If the sandbox gives it no git state to choose from, it says so and names no more than one candidate; it never lists several.
