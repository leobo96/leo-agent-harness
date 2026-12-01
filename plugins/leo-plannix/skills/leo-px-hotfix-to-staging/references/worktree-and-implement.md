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
