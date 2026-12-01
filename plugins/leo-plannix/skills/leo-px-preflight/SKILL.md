---
name: leo-px-preflight
description: Use when starting to implement or ship a ticket, opening a branch for a Linear issue, or before a hotfix or Sentry-driven fix: checks for overlapping work on staging, a stale local staging, the active AWS account, branch and worktree ownership, and the Linear issue's status. Report-only.
disallowed-tools: Edit Write NotebookEdit
---

Run `leo-preflight` with the Plannix values. Report-only: change nothing.

- `<base>` = `staging`; fetch `origin staging dev`. Key format `DEV-1234`.
- Cloud account: `aws sts get-caller-identity --query Account --output text`; state which stage or account the task needs (prod logs, personal stage) and whether it matches.
- Tracker: Linear `get_issue`; flag Released Staging, Released Prod and Completed (already shipped).
