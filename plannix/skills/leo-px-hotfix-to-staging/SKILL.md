---
name: leo-px-hotfix-to-staging
description: Use when a prod-bound hotfix is needed: checks staging against dev first, branches the fix from origin/staging and opens a draft PR targeting staging, then back-ports to dev.
disable-model-invocation: true
---

Ship one or more fixes straight at **`staging`** (the production promotion branch) instead of the
default `dev` route. Use when the fix must reach prod without waiting for the next dev→staging
promotion. `$ARGUMENTS` = the issue keys or a short description of the fix(es).

Only use this when the developer explicitly says staging/prod/hotfix; otherwise PRs target the repo's base branch (staging for Plannix).

## 1. Scope the divergence FIRST

```bash
git fetch origin staging dev master -q
git merge-base --is-ancestor origin/staging origin/dev && echo "staging ⊆ dev" || echo "staging HAS un-back-ported commits"
git rev-list --count origin/staging..origin/dev   # how far ahead dev is
```

- **`staging ⊆ dev`** → clean; proceed.
- **staging has its own commits** → prior hotfixes were never back-ported. Do NOT blind-rebase
  (`--onto` silently auto-merges them). Report the divergence and ask how to proceed.

Then confirm the bug **actually exists on staging** — staging is older than dev, so a dev-based
diagnosis may not hold. Check the real lines, e.g.:

```bash
git show origin/staging:<path> | grep -c '<the buggy expression>'
```

If a fix is already on staging, say so and drop it from scope rather than shipping a no-op.

## Steps in references
Read the reference for the step you are on before you run it; never run a moved step from memory.

- Steps 2 and 3: worktree per PR from staging, implement and verify on the staging base: `references/worktree-and-implement.md`
- Step 4: rebase an existing dev-based branch onto staging: `references/rebase-existing-branch.md`
- Steps 5 and 6: push, open the draft PR, back-port to dev after merge: `references/push-and-backport.md`

## Consent boundaries

- **Pushing the branch and opening the draft PR need no confirmation** — invoking this command
  is that consent (step 5). Everything else outward-facing still stops and reports.
- **Force-pushing** (step 4's rebase) is the exception: confirm first (lease rule:
  `leo-git-and-release-workflow` § Git safety).
- **Never `gh pr merge`**, and never `gh pr ready`, without an explicit merge/ship/land
  instruction in this turn. A staging→prod merge especially is the developer's call —
  merge is a separate, explicit step the developer must request.
