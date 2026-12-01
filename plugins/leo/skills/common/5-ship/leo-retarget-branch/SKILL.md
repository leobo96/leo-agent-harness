---
name: leo-retarget-branch
description: Use when a feature branch and its open PR must move from one base branch to another (rebase --onto, retarget the PR); the default is the Orchestrator section's Integration branch to its Base branch.
argument-hint: [old-base] [new-base]   (default: Integration branch, Base branch)
disable-model-invocation: true
---

# Retarget a branch

Arguments: `$ARGUMENTS`. First word = old base (default: the `Integration branch` in the repo's `## Orchestrator` section), second = new base (default: its `Base branch`). When either default is unset, ask the user once via AskUserQuestion and suggest saving it under that key. Below, `OLD` and `NEW` are those two names.

Rewrites branch history and force-pushes. Run only the read-only scoping in Step 1 before the user confirms.

## Step 0: Identify the branch and PR

```bash
BRANCH=$(git branch --show-current)
gh pr view --json number,baseRefName,headRefName,isDraft,state
```

No open PR, or `baseRefName` is not `OLD`: stop and ask.

Stacked check: `gh pr list --state open --base "$BRANCH" --json number,headRefName`. Any row is a PR stacked on this branch: force-pushing this branch would mark it MERGED and strand its commits. Stop and follow `leo-rebase-stacked-pr` (rebase the stacked branches in the same sitting) before Step 2.

## Step 1: Scope the divergence (read-only)

Two long-lived bases move independently, and a tip-level commit count does not say whether the files this branch touches are safe to rebase. Only a per-file diff does.

```bash
git fetch origin OLD NEW --quiet
git rev-list --count origin/NEW..origin/OLD
git rev-list --count origin/OLD..origin/NEW
BASE=$(git merge-base origin/OLD HEAD)
git log --oneline "$BASE"..HEAD
TOUCHED=$(git diff --name-only "$BASE"..HEAD)
git diff origin/NEW origin/OLD -- $TOUCHED
```

- **Empty diff**: the files are identical on both bases; the rebase is mechanically safe.
- **Non-empty diff**: read it. A textual conflict is ordinary. A semantic collision (NEW already implements the same behavior differently) rebases cleanly and silently duplicates or reverts logic. Report the files and what NEW did, and get the user's call before rebasing.

Report the result and get an explicit go before Step 2.

## Step 2: Rebase

```bash
git rebase --onto origin/NEW origin/OLD HEAD
```

Resolve conflicts toward NEW's version when the same logic exists on both sides; never keep both. Never `git rebase --skip` without asking: it drops that change.

## Step 3: Verify

A clean rebase exit is not proof. Run the repo's `Typecheck command` (root run per `Typecheck policy`; with `pre-push hook`, filtered to the touched packages) and the test suites of every touched package, not only the conflicted ones.

Stray-file audit before any push:

```bash
git diff --name-only origin/NEW HEAD
```

Every file must be in the branch's scope. An unexpected file, especially a deletion relative to NEW, usually means a blanket `git add` swept in a revert of NEW's work: `git checkout origin/NEW -- <file>` and amend.

## Step 4: Push and retarget

The go from Step 1 covers the force-push. Stop instead when `gh pr list --state open --base "$BRANCH"` is non-empty (Step 0).

```bash
git push --force-with-lease origin "$BRANCH"
gh pr edit --base NEW
```

Never a bare `--force`.

## Step 5: Report

- Re-fetch `gh pr view --json baseRefName` to prove the new base.
- Typecheck and tests passed after the rebase.
- Stray-file audit clean, or what was restored.
- Conflicts resolved and how.
