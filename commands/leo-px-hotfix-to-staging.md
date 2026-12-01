---
description: Branch a fix from origin/staging and open a draft PR targeting staging (prod-bound hotfix)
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

## 2. Worktree per PR, branched from staging

Per `~/.claude` git safety: worktree from the start, absolute paths, `pnpm -C <abs>`.

```bash
git worktree add .claude/worktrees/<slug> -b fix/<slug> origin/staging
cp apps/web/.env.local .claude/worktrees/<slug>/apps/web/.env.local   # gitignored, not in new worktrees
pnpm -C /abs/path/to/.claude/worktrees/<slug> install --frozen-lockfile --prefer-offline
```

One worktree per PR when shipping several fixes — keeps them independently reviewable/revertable.

## 3. Implement + verify ON THE STAGING BASE

Staging has a different package set and older code than dev, so **re-run everything**; earlier
dev-based green results do not carry over.

```bash
TURBO_FORCE=true pnpm check          # from repo root of the worktree; forced (shared contracts cache stale-green)
pnpm test <changed paths>                                  # unit
```

`e2e/ui` **works** — run the specs covering the change; don't cite it as a gap:

```bash
pnpm exec playwright test --config playwright.ui.config.ts --workers=<confirmed N> \
  --project=ui-chromium ui/<area>/<spec>.spec.ts
```

The worker count is confirmed with the user before any local Playwright run (default 1 on a dev server; see `leo-testing` → E2E runs). hono-apps vitest must run from that package root.

Prefer a **falsification pass** on each behavioral fix: revert the fix, confirm the new test goes
RED, restore it. A green suite alone doesn't prove the test detects the bug.

## 4. Rebasing an existing dev-based branch onto staging

If the work already exists on top of `dev`:

```bash
git -C <worktree> rebase --onto origin/staging origin/dev
git -C <worktree> log --oneline origin/staging..HEAD   # expect ONLY your commits
git push --force-with-lease origin fix/<slug>
gh pr edit <N> --base staging
gh pr view <N> --json baseRefName,commits -q '"\(.baseRefName) commits=\(.commits|length)"'
```

Re-verify after rebasing (step 3) and grep that your changes actually survived it. Force-push rule:
`leo-git-and-release-workflow` § Git safety.

## 5. Push + open the draft PR

Invoking this command **is** the consent to push the branch and open the draft PR — don't ask
first. Verification (step 3) still gates it: run the checks, then push and open regardless of
colour, and let the PR body carry a red result honestly rather than withholding the PR.

```bash
git -C <worktree> push -u origin fix/<slug>
gh pr create --draft --base staging --head fix/<slug> --title "..." --body "..."
```

Body must state: root cause (with measurements, not prose), the fix, verification actually run,
and explicit trade-offs/notes for review. Never assert a limitation you haven't re-verified this
session — a stale memory is a hypothesis, not a citable fact.

Report the PR url/number on its own line when done. Opening it is where this command ENDS —
marking it ready, waiting on checks, and merging are a separate, explicit step the developer must request.

## 6. After merge — back-port to dev

A staging-direct fix is **absent from dev** and will be clobbered by the next promotion. Carry it
back with a no-squash merge (long-lived branches never squash):

```bash
git fetch origin && git switch dev && git pull
git merge --no-ff origin/staging -m "chore: back-port staging hotfixes into dev"
```

Back-port to `dev` per `leo-git-and-release-workflow`. Flag it in the PR so it isn't forgotten.

## Consent boundaries

- **Pushing the branch and opening the draft PR need no confirmation** — invoking this command
  is that consent (step 5). Everything else outward-facing still stops and reports.
- **Force-pushing** (step 4's rebase) is the exception: confirm first (lease rule:
  `leo-git-and-release-workflow` § Git safety).
- **Never `gh pr merge`**, and never `gh pr ready`, without an explicit merge/ship/land
  instruction in this turn. A staging→prod merge especially is the developer's call —
  merge is a separate, explicit step the developer must request.
