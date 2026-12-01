---
name: leo-whats-next
description: Use when asked what is next, where things stand, or for a progress bar ("pb"): reports open PRs, runs, worktrees and open items and ranks at most five next actions, or prints a 20-cell progress bar with percent and one next action. Report-only.
disable-model-invocation: true
disallowed-tools: Edit Write NotebookEdit
---

# What is next

Report-only. Build the answer from the live state, never from memory alone. `<base>` is the repo's `Base branch` (`leo-vocabulary`).

## Read in this order
- **Open PRs:** `gh pr list --author @me --state open --json number,title,isDraft,statusCheckRollup`, plus any PR this session opened. Show draft or ready and the check state.
- **Runs:** `gh run list --branch <base> --limit 5`, and the same for each branch in play.
- **Worktrees and branches:** `git worktree list`, `git status --porcelain` per tree, and unmerged local branches.
- **Conversation:** pending asks, unverified claims, follow-up tickets.

## Output
- A numbered list of at most 5 next actions, most important first.
- Each action is concrete, starts in under two minutes, and carries a time estimate.
- End with the single action to take first. Execute none of them.

## Also covers
- **Progress bar:** When asked for a progress bar or "pb": read `references/progress-bar.md`.
