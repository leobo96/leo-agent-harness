---
name: leo-px-promote
description: Use when opening or updating the staging→master draft promotion PR (changelog by Linear ID); the argument dev does dev→staging, merged verifies the prod deploy and resolves the linked Sentry issues.
argument-hint: [dev | merged]   (default: staging→master)
disable-model-invocation: true
---

Run `leo-promote` with the Plannix roles: `Release branch` = `master`, `Base branch` = `staging`, `Integration branch` = `dev`. The argument `dev` is its `integration` mode; `merged` is unchanged.

Plannix values:
- Tracker IDs match `DEV-\d+`; titles come from Linear `get_issue`. Error monitoring is Sentry: short IDs from `Fixes <PROJECT>-<ID>` or a sentry.io URL; resolve with the Sentry MCP `update_issue`.
- PRs with no Linear ID: `list_projects` (team `DEV`, state `started`), ask one PR at a time. Never offer Belfort or Helix projects (labels only). New issues: `save_issue`, team `DEV`, Italian title and description, status untouched.
- PR titles: `Staging` for staging→master, `Dev` for dev→staging. Footer: `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
- Never change a Linear status: Released Prod and Completed are human-only.
- Merging a promotion needs an AskUserQuestion yes even after "promote": show the commit count, red or advisory checks and post-deploy steps. "Merge when pre-promotion is green" means all Pre-promotion jobs green, advisory ones included; red advisory jobs are root-caused (`leo-fix-ci`), not waived.
- "Push to staging, then open the PR to master" waives the PR into staging and its UI-test gate, never the prod merge: branch from `origin/staging`, cherry-pick only the scoped commit, never push local `dev` HEAD to `staging`, open `staging`→`master` as a draft and merge with `--merge`.
- Post-deploy backend paths: `apps/plannix-services/**`, `apps/be-common/**`, `infra/**`, backend `packages/*`; run `deploy-prod.yml` (`gh run list --workflow=deploy-prod.yml --limit 5`). Frontend: `gh api "repos/plannix/plannix/deployments?sha=<merge-sha>"`, the `Production – plannix-app` deployment, its `/statuses` reach `success`.
