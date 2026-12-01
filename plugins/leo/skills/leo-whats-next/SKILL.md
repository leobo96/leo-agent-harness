---
name: leo-whats-next
description: Use when asked what is next, where things stand, or what to do after a pause: reports open PRs, runs in flight, leftover worktrees and branches, and open items from the conversation, then ranks at most five next actions. Report-only, never executes them.
disallowed-tools: Edit Write NotebookEdit
---

# What is next

Report-only. Build the answer from the live state, never from memory alone. `<base>` is the repo's `Base branch` (`references/repo-concepts.md` in `leo-git-and-release-workflow`).

## Read in this order
- **Open PRs:** `gh pr list --author @me --state open --json number,title,isDraft,statusCheckRollup`, plus any PR this session opened. Show draft or ready and the check state.
- **Runs:** `gh run list --branch <base> --limit 5`, and the same for each branch in play.
- **Worktrees and branches:** `git worktree list`, `git status --porcelain` per tree, and unmerged local branches.
- **Conversation:** pending asks, unverified claims, follow-up tickets.

## Output
- A numbered list of at most 5 next actions, most important first.
- Each action is concrete, starts in under two minutes, and carries a time estimate.
- End with the single action to take first. Execute none of them.
