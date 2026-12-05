# Skills and agents

Agents (preloaded skills per agent are in `plugins/leo-coding-harness/agents/`): `leo-reviewer`, `leo-backend-coder`, `leo-frontend-coder`, `leo-fullstack-coder`, `leo-orchestrator`, `leo-codemod-reviewer`.

- **Vocabulary:** `leo-vocabulary` (every concept a skill may name, its `## Orchestrator` key, and the stop-ask-save protocol for an undefined key)
- **Language and schemas:** `leo-typescript-core`, `leo-zod-schemas`
- **Frontend:** `leo-react-components`, `leo-react-query-and-forms`, `leo-storybook-and-i18n`, `leo-routing`, `leo-ux-principles`, `leo-design-review`, `leo-testing`
- **Backend:** `leo-ddd-fcis`, `leo-aws-lambda-hono-sst`
- **Context and CI:** `leo-agent-working-style` (weigh per-session token cost; also scheduled, headless and cloud-run work), `leo-fix-ci` (parallel CI diagnose-and-fix)
- **Git flow by repo roles:** `leo-preflight` (report-only checks before a ticket), `leo-hotfix`, `leo-promote` and `leo-backport-base` (typed skills; `leo-backport-base` merges the base into the integration branch); they read the base, integration and release branches and the tool keys from the repo's `## Orchestrator` section (concepts in `leo-vocabulary`).
- **Generalized (repo keys, from the Plannix skills):** `leo-ship` (ship a PR end to end by repo roles), `leo-triage-sentry-prod` (prod error-monitoring triage, then fixes under one umbrella PR), `leo-triage-sentry-nonprod` (non-prod triage by stage, report-only), `leo-triage-dependabot` (verdict per open Dependabot PR, report-only), `leo-tracking-audit` (analytics plan, implement, audit), `leo-feature-strategy` (idea to decided PRD page), `leo-feature-ops` (PRD page to tracker work), `leo-support-deflection-wiki` (support-center articles for the inbox AI agent), `leo-test-audit`, `leo-stored-shape-migration` (also PR split and release sequencing), `leo-sst-ops` (CloudFormation export removal, secret fixes, full stage wipe); each reads its tools and paths from the repo's `## Orchestrator` keys (concepts in `leo-vocabulary`).
- **New apps:** `leo-link-app-to-main-app` (create a satellite app the main app hands users to, with each stage's address, env, sign-in redirect, backend origin and hand-off link; hosting steps in `references/vercel.md`; the repo's own addresses live in its `leo-working-with-<repo>` skill)
- **Shell and environment:** `leo-shell-safety` (destructive and background commands, env files, hook scripts, zsh and BSD quirks)
- **Working style:** `leo-engineering-principles`, `leo-debugging-and-verification`, `leo-git-and-release-workflow`, `leo-agent-working-style`, `leo-monorepo-and-dependencies`
- **Session:** `leo-triage-insights` (capture learnings; also triages the /insights report)
- **Skill discovery:** `leo-find-skills` (vendored from vercel-labs/skills, MIT: search and install skills from the open ecosystem with `npx skills`)
- **Feature work:** `leo-prototype-feature` (after `leo-feature-strategy`, before `leo-feature-ops`)
- **Orchestration and review:** `leo-orchestrator-playbook` (long-form steps of the orchestrator agent), `leo-add-rule` (add a rule to a skill; also turns PR review comments into rules and applies them)
- **Test corpus and strategy:** `leo-test-audit` (strategy, layer placement, corpus and import-time modes; also e2e spec drift after merges)
- **Setup:** `leo-bootstrap` (installs missing prerequisites)
- **Superpowers fallback:** `leo-superpowers-fallback` (coverage map and stand-ins when `superpowers` is absent)
- **Generalized from Plannix workflows (values in `leo-working-with-plannix`):** `leo-conventions-review` (also the frontend diff audit), `leo-declutter` (also prunes landed branches and worktrees), `leo-team-comms`, `leo-prototype-feature`, `leo-ddd-fcis`, `leo-agent-working-style`, `leo-rebase-stacked-pr`
- **Coders:** `leo-coder-workflow` (research, scope, test-first, verify and report rules shared by every coder agent)
- **Ported from personal commands:** `leo-whats-next` (report-only: open PRs, runs, worktrees, ranked next actions; also the progress bar) in `leo-coding-harness`; `leo-dev-servers` (dev servers and Storybook: free port, narrowed globs, story links) and the corpus refresh in `leo-test-audit` (re-list, classify and republish the E2E audit artifact), all in `leo-coding-harness`.
- **Design references:** `leo-prototype-feature` carries the Mobbin and Refero reference search and the reference-first method in its references. The Cinema Milano rules were folded into the generic skills (`leo-react-components`, `leo-routing` `start-server-functions`, `leo-ddd-fcis`, `leo-typescript-core`, `leo-ux-principles`); its repo values are the block in `docs/repo-values.md`.
- **Wiki curation:** `leo-curate-wiki` (propose and approve wiki updates from raw sources, user-invoked) reads the repo's `Wiki ...` keys; Plannix's values and Italian layout are in `leo-working-with-plannix` → `references/wiki-plannix.md`.
- **Ported from `~/.claude`:** `leo-component-library-extraction` (extract, set up and audit a component library; long detail in references) in `leo-coding-harness`; the optional `leo-orchestration-helpers` plugin (skill `leo-orchestrator-sync` plus a SessionStart stale-check hook) layers a personal orchestrator on a repo's own one.
- **Typed skills and utilities (run as `/leo-coding-harness:<name>`):** `leo-handoff` (note for a teammate taking over), `leo-pre-pr` (pre-PR hygiene gate and PR body lint), `leo-stored-shape-migration` (when a change must split into separate PRs), `leo-sst-ops` (missing or unbound secret), `leo-declutter` (delete landed branches and worktrees); the long steps live in each skill's `references/`.
- **Design motion and method:** `leo-design-motion` (animation decisions, easing, springs, gestures, performance, reduced motion) is written from the same ideas as the third-party apple-design and emil-design-eng skills; the reference-first method lives in `leo-prototype-feature`.
- **Generalized from repo rules (concepts in `leo-vocabulary`):** `leo-frontend-performance` (perceived speed; server data flow in `references/data-flow.md`: persisted cache allowlist, no navigation in effects, save-then-close, fault and slow-response e2e), `leo-react-components` → `references/loading-states.md` (one loading state, the `Loading` story) and `leo-testing` → `references/test-value.md` (classify a red, weakening a test, catch log, critical journeys). Plannix values are in `leo-working-with-plannix` → `references/plannix-keys.md`.
- **Stack skills from repo style guides:** `leo-routing` (code-based routes, layout guards, typed navigation, the link wrapper); the link-wrapper and dynamic-string rules are also in `leo-react-components` and `leo-storybook-and-i18n`, and the `Formatter settings` key is in `leo-vocabulary`.
- **Vendored third-party skills (with licences):** `find-skills` (vercel-labs/skills, MIT) is vendored as `leo-find-skills` in the main `leo-coding-harness` plugin (`plugins/leo-coding-harness/THIRD-PARTY.md`); the `tech-resume-optimizer`, `resume-ats-optimizer` and `cover-letter-generator` skills (paramchoudhary/resumeskills, MIT) live as `leo-*` skills in the `leo-personal-life-harness` plugin (`plugins/leo-personal-life-harness/THIRD-PARTY.md`). Each keeps its upstream `LICENSE`. The old `third-party/` folder is gone.

## Personal-life plugin
`leo-personal-life-harness` (optional, separate from the coding plugin) carries `leo-todoist` and `leo-notion` (the official `td` and `ntn` CLIs as tools, with setup, auth and agent rules) and the three vendored resume/cover-letter skills above.

## Skills by phase
The skill folders are flat (`skills/<name>/`); the spec-driven development phase of each is listed here.

- **0-core:** `leo-handoff`, `leo-orchestrator-playbook`, `leo-shell-safety`, `leo-superpowers-fallback`, `leo-team-comms`, `leo-vocabulary`, `leo-whats-next`
- **1-specify:** `leo-feature-strategy`, `leo-prototype-feature`, `leo-support-deflection-wiki`, `leo-ux-principles`
- **2-plan:** `leo-create-linear-issue`, `leo-engineering-principles`, `leo-feature-ops`, `leo-triage-sentry-prod`, `leo-triage-sentry-nonprod`, `leo-triage-dependabot`, `leo-preflight`, `leo-stored-shape-migration`
- **3-implement:** `leo-aws-lambda-hono-sst`, `leo-coder-workflow`, `leo-ddd-fcis`, `leo-design-motion`, `leo-frontend-performance`, `leo-new-module`, `leo-react-components`, `leo-react-query-and-forms`, `leo-routing`, `leo-storybook-and-i18n`, `leo-typescript-core`, `leo-zod-schemas`
- **4-verify:** `leo-conventions-review`, `leo-debugging-and-verification`, `leo-design-review`, `leo-pre-pr`, `leo-testing`
- **5-ship:** `leo-git-and-release-workflow`, `leo-promote`, `leo-backport-base`, `leo-rebase-stacked-pr`, `leo-ship`
- **6-maintain:** `leo-bootstrap`, `leo-curate-wiki`, `leo-fix-ci`, `leo-hotfix`, `leo-sst-ops`
- **7-analysis:** `leo-component-library-extraction`, `leo-declutter`, `leo-dev-servers`, `leo-monorepo-and-dependencies`, `leo-test-audit`, `leo-tracking-audit`
- **8-agent-improvement:** `leo-add-rule`, `leo-agent-working-style`, `leo-audit-prompts`, `leo-triage-insights`, `leo-explore-grit-hook-opportunities`
