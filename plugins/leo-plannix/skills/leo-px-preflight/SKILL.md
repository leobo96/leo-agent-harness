---
name: leo-px-preflight
description: Use when starting to implement or ship a ticket, opening a branch for a Linear issue, or before a hotfix or Sentry-driven fix: checks for overlapping work on staging, a stale local staging, the active AWS account, branch and worktree ownership, and the Linear issue's status. Report-only.
disallowed-tools: Edit Write NotebookEdit
---

# Preflight

Report-only: change nothing. Input: a ticket key (`DEV-1234`), a keyword, or nothing (use the current branch name). Use absolute paths.

## Checks

1. **Overlap.** `gh pr list --base staging --state all --limit 30 --search "<key or keyword>"` and `gh pr list --state open --json number,title,headRefName,files` filtered to the files the work will touch. Also `git log origin/staging --since=30.days -S"<keyword>" --oneline`. List every hit with its state; a merged or open hit means the work may already exist.
2. **Staging freshness.** `git fetch origin staging dev`, then `git rev-list --count staging..origin/staging` (a stale local `staging` misleads diffs). Branch work from `origin/staging`, never the local branch.
3. **AWS account.** `aws sts get-caller-identity --query Account --output text`; state which stage or account the task needs (prod logs, personal stage) and whether it matches.
4. **Branch and worktree ownership.** `git worktree list` and `git branch --show-current`; flag a branch checked out in another worktree (never `git checkout` it; create a worktree instead) and any dirty worktree.
5. **Linear.** If a key was given, `get_issue` for its status and parent; flag Released Staging / Released Prod / Completed (already shipped).

Output one table: check | ok / warn | evidence. End with the single first action (for example "overlap: #5284 already adds the roadmap state, ask Leo").
