---
name: leo-px-backport-staging-dev
description: Use when origin/staging must be back-ported into dev with a no-squash merge commit and pushed.
disable-model-invocation: true
---

Run `leo-backport` with the Plannix roles: `<base>` = `staging`, `<integ>` = `dev`.

Plannix values:
- Install in the temporary worktree: `pnpm -C <tmp> install --frozen-lockfile --prefer-offline` (the pre-push hook needs it).
- Merge message: `Merge staging into dev (back-port)`.
