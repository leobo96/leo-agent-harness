# Git flow on Plannix (values for the generic skills)

The generic `leo-promote`, `leo-hotfix`, `leo-promote`, `leo-preflight` and `leo-ship` read the keys in `plannix-keys`. The Plannix specifics that used to sit in thin overrides:

## leo-promote

Run `leo-promote` with the Plannix roles: `Release branch` = `master`, `Base branch` = `staging`, `Integration branch` = `dev`. The argument `dev` is its `integration` mode; `merged` is unchanged.

Plannix values:
- Tracker IDs match `DEV-\d+`; titles come from Linear `get_issue`. Error monitoring is Sentry: short IDs from `Fixes <PROJECT>-<ID>` or a sentry.io URL; resolve with the Sentry MCP `update_issue`.
- PRs with no Linear ID: `list_projects` (team `DEV`, state `started`), ask one PR at a time. Never offer Belfort or Helix projects (labels only). New issues: `save_issue`, team `DEV`, Italian title and description, status untouched.
- PR titles: `Staging` for staging→master, `Dev` for dev→staging. Footer: `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
- Never change a Linear status: Released Prod and Completed are human-only.
- A promotion PR is never merged by the agent (`leo-promote`): show the commit count, red or advisory checks and post-deploy steps and hand it to the user. "Merge when pre-promotion is green" means all Pre-promotion jobs green, advisory ones included; red advisory jobs are root-caused (`leo-fix-ci`), not waived.
- "Push to staging, then open the PR to master" waives the PR into staging and its UI-test gate, never the prod merge: branch from `origin/staging`, cherry-pick only the scoped commit, never push local `dev` HEAD to `staging`, open `staging`→`master` as a draft and merge with `--merge`.
- Post-deploy backend paths: `apps/plannix-services/**`, `apps/be-common/**`, `infra/**`, backend `packages/*`; run `deploy-prod.yml` (`gh run list --workflow=deploy-prod.yml --limit 5`). Frontend: `gh api "repos/plannix/plannix/deployments?sha=<merge-sha>"`, the `Production – plannix-app` deployment, its `/statuses` reach `success`.

## leo-hotfix

Run `leo-hotfix` with the Plannix roles: `<base>` = `staging`, `<integ>` = `dev`, `<release>` = `master`. Use it only when the developer says staging, prod or hotfix; otherwise PRs target `staging` through the normal route.

Plannix values:
- Env file in a new worktree: `cp apps/web/.env.local .claude/worktrees/<slug>/apps/web/.env.local`.
- Install: `pnpm -C <abs worktree> install --frozen-lockfile --prefer-offline`.
- Verify: `pnpm test <changed paths>`; the root check is the pre-push hook's (`TURBO_FORCE=true pnpm check`, because the shared contracts cache goes stale-green). hono-apps vitest runs from that package root.
- E2E: `pnpm exec playwright test --config playwright.ui.config.ts --workers=<confirmed N> --project=ui-chromium ui/<area>/<spec>.spec.ts`. Confirm the worker count with the user first (default 1 on a dev server; `leo-testing`, E2E runs).
- Back-port: `leo-promote`.

## leo-promote

Run `leo-promote` with the Plannix roles: `<base>` = `staging`, `<integ>` = `dev`.

Plannix values:
- Install in the temporary worktree: `pnpm -C <tmp> install --frozen-lockfile --prefer-offline` (the pre-push hook needs it).
- Merge message: `Merge staging into dev (back-port)`.

## leo-preflight

Run `leo-preflight` with the Plannix values. Report-only: change nothing.

- `<base>` = `staging`; fetch `origin staging dev`. Key format `DEV-1234`.
- Cloud account: `aws sts get-caller-identity --query Account --output text`; state which stage or account the task needs (prod logs, personal stage) and whether it matches.
- Tracker: Linear `get_issue`; flag Released Staging, Released Prod and Completed (already shipped).
