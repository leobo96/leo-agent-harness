---
name: leo-px-hotfix-to-staging
description: Use when a prod-bound hotfix is needed: checks staging against dev first, branches the fix from origin/staging and opens a draft PR targeting staging, then back-ports to dev.
disable-model-invocation: true
---

Run `leo-hotfix` with the Plannix roles: `<base>` = `staging`, `<integ>` = `dev`, `<release>` = `master`. Use it only when the developer says staging, prod or hotfix; otherwise PRs target `staging` through the normal route.

Plannix values:
- Env file in a new worktree: `cp apps/web/.env.local .claude/worktrees/<slug>/apps/web/.env.local`.
- Install: `pnpm -C <abs worktree> install --frozen-lockfile --prefer-offline`.
- Verify: `TURBO_FORCE=true pnpm check` from the worktree root (the shared contracts cache goes stale-green), then `pnpm test <changed paths>`. hono-apps vitest runs from that package root.
- E2E: `pnpm exec playwright test --config playwright.ui.config.ts --workers=<confirmed N> --project=ui-chromium ui/<area>/<spec>.spec.ts`. Confirm the worker count with the user first (default 1 on a dev server; `leo-testing`, E2E runs).
- Back-port: `leo-px-backport-staging-dev`.
