---
name: leo-preflight
description: Use when starting to implement or ship a ticket, opening a branch for a tracker issue, or before a hotfix or error-monitoring-driven fix: checks for overlapping work on the base branch, a stale local base, the active cloud account, branch and worktree ownership, and the issue's status. Report-only.
disallowed-tools: Edit Write NotebookEdit
---

# Preflight

Report-only: change nothing. Input: a ticket key, a keyword, or nothing (use the current branch name). Use absolute paths. `<base>` is the repo's `Base branch` (`references/repo-concepts.md` in `leo-git-and-release-workflow`).

## Checks
1. **Overlap.** `gh pr list --base <base> --state all --limit 30 --search "<key or keyword>"`, and `gh pr list --state open --json number,title,headRefName,files` filtered to the files the work will touch. Also `git log origin/<base> --since=30.days -S"<keyword>" --oneline`. List every hit with its state; a merged or open hit means the work may already exist.
2. **Base freshness.** `git fetch origin <base>`, then `git rev-list --count <base>..origin/<base>`; a stale local base misleads diffs. Branch work from `origin/<base>`, never the local branch.
3. **Cloud account.** Run the repo's `Cloud account check` and state which account or stage the task needs and whether it matches. Key unset: say it was skipped.
4. **Branch and worktree ownership.** `git worktree list` and `git branch --show-current`; flag a branch checked out in another worktree (create a worktree instead of checking it out) and any dirty worktree.
5. **Tracker.** With a key given, read the issue's status and parent through the repo's `Tracker`; flag a shipped or human-only status such as one listed in `Human-only statuses`.

Output one table: check | ok / warn | evidence. End with the single first action.
