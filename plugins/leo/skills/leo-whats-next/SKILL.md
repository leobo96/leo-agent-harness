---
name: leo-whats-next
description: Use when asked what is next, where things stand, or for a progress bar ("pb"): reports open PRs, runs, worktrees and open items and ranks at most five next actions, or prints a 20-cell progress bar with percent and one next action. Report-only.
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
- **Propose merge, ready or back-port only for PRs this session opened** (or the user named). Other open PRs are listed with their state and left alone: they belong to another session or branch.
- Execute none of them while reporting.
- End with `AskUserQuestion` asking which task to do next: the top 4 actions as options (the 5th stays in the list only), the recommended first action first and marked "(Recommended)", each description carrying its time estimate. Start the chosen task only after the answer.

## Also covers
- **Progress bar:** When asked for a progress bar or "pb": read `references/progress-bar.md`.
