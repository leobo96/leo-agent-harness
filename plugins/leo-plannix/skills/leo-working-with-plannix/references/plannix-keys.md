# Plannix keys for the generic skills

Paste this block as the `## Orchestrator` section of the Plannix repo's CLAUDE.md (merge with the keys already there). The generic skills (`leo-ship`, `leo-promote`, `leo-hotfix`, `leo-backport`, `leo-preflight`, `leo-triage-errors`, `leo-tracking-audit`, `leo-feature-strategy`, `leo-feature-ops`, `leo-support-deflection-wiki`, `leo-e2e-spec-drift`, `leo-stored-shape-migration`, `leo-cfn-export-removal`, `leo-full-wipe-stage`) read these; the concepts are defined in `leo-vocabulary`.

```
- **Base branch:** staging
- **Integration branch:** dev
- **Release branch:** master
- **Tracker:** Linear
- **Tracker key:** DEV
- **Human-only statuses:** Released Prod / Completed
- **Status after base merge:** Released Staging
- **Bug backlog project:** Zero Bug Backlog
- **Issue language:** Italian
- **Typecheck command:** TURBO_FORCE=true pnpm check
- **Related-test command:** pnpm test <changed paths>
- **Error monitoring:** Sentry
- **Error monitoring org:** plannix-inc
- **Prod environments:** prod, common-prod, vercel-production
- **Non-prod environments:** staging, dev, common-dev, personal stages (leonardo, edo, jimmy, dw)
- **Excluded projects:** aws-backend
- **Triage script:** node "${CLAUDE_PLUGIN_ROOT}/scripts/leo-sentry-triage.mjs" (leo-plannix plugin)
- **Backend paths:** apps/plannix-services/**, apps/be-common/**, infra/**, backend packages/*
- **Release deploy checks:** workflow deploy-prod.yml (run carries the PR head SHA); frontend: GitHub deployment "Production – plannix-app" reaches success
- **Cloud account check:** aws sts get-caller-identity --query Account --output text
- **Cloud region:** eu-central-1
- **Infra directory:** apps/plannix-services
- **Infra build command:** sst build --stage <stage>
- **Web source path:** apps/web/src
- **E2E spec path:** apps/web/e2e/ui
- **Team chat:** Slack (drafts through `slack_send_message_draft`)
- **Thread title format:** `🧵 <topic> e <request> @person`
- **Storybook directory:** apps/web
- **Storybook start command:** STORYBOOK_STORIES_GLOB='<globs>' pnpm exec storybook dev -p <port> --no-open
- **Dev servers:** `pnpm web` (ready `✓ Ready in`, failure `Error|EADDRINUSE|ELIFECYCLE`); `echo y | pnpm backend:leo` (ready `✔  Deployed:`, failure `✖|Error:|ROLLBACK|ELIFECYCLE`)
- **Local env files:** apps/web/.env.local, apps/web/better-auth.db, bruno/.env, infra/.env.leonardo
- **Dev server preflight:** `references/dev-servers-plannix.md` (gateway URL, Better Auth migration, personal stage rules)
- **Install command for fresh worktrees:** pnpm install --frozen-lockfile --prefer-offline
- **Secret store:** AWS SSM Parameter Store
- **Secret set command:** gh workflow run set-secret.yml (runbook: `references/secret-fix-a-and-b.md`)
- **Secret binding:** the `bind:` list of the function in infra/stacks/frozen/api.ts (runbook: `references/secret-bind-and-value-checks.md`)
- **Secret read modes:** `getSecret` (eager, needs a bind) and `getSecretLazy` (runtime, no bind)
- **Data store:** DynamoDB (read-only profile in personal memory)
- **Identity stores:** BetterAuth Postgres (databases betterauth_<env>), Cognito
- **Analytics:** Mixpanel
- **Analytics projects:** org 2307029; prod 4063900; non-prod server-side 4027017
- **Tracking guidelines:** .docs/raw-sources/packages/tracking/TRACKING_GUIDELINES.md and .claude/rules/tracking.md
- **Support inbox:** Intercom
- **Product knowledge:** support-data-model reference of leo-working-with-plannix
- **Support knowledge ids:** support-wiki-ids reference of leo-working-with-plannix
- **Domains:** Helix manages subscriptions only; product data and internal views live in the module and plannix-internal-web
```
- **Flaky quarantine window:** 24 hours (`test.fixme` plus a Linear ticket).
- **Test catch log:** `.docs/raw-sources/web/test-catch-log.md`.
- **Critical journeys marker:** `@critical` tag (`pnpm -C apps/web e2e:ui:critical`, `*.t0.spec.ts`).
- **Persisted cache allowlist:** the allowlist is a target; today `apps/web` persists everything except `query-persist-denylist.ts`.
- **Network fault helpers:** `apps/web/e2e/_fixtures/network-faults.ts` (`failRoute`, `slowRoute`).
- **Loading story check:** `pnpm skeleton-stories` (allowlist `scripts/check-skeleton-stories.allowlist.json`).
- **Tracking hook:** `useTracking()`.
- **Wiki directory:** `.docs/wiki/`; **Wiki index file:** `WIKI.md`; **Wiki raw sources:** `.docs/raw-sources/**`; **Wiki language:** Italian; **Wiki layout:** `wiki-plannix` reference of leo-working-with-plannix; **Wiki external sources:** `.understand-anything/*.json` and `.claude/rules/*.md` (list in `.docs/raw-sources/external-sources.md`); **Wiki protected paths:** `.claude/rules/`, `.understand-anything/`, `.docs/plans/`, `.docs/superpowers/`.
