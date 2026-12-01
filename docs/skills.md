# Skills and agents

Agents (preloaded skills per agent are in `plugins/leo/agents/`): `leo-reviewer`, `leo-backend-coder`, `leo-frontend-coder`, `leo-fullstack-coder`, `leo-orchestrator`, `leo-codemod-reviewer`.

- **Vocabulary:** `leo-vocabulary` (every concept a skill may name, its `## Orchestrator` key, and the stop-ask-save protocol for an undefined key)
- **Language and schemas:** `leo-typescript-core`, `leo-zod-schemas`
- **Frontend:** `leo-react-components`, `leo-react-query-and-forms`, `leo-storybook-and-i18n`, `leo-nextjs`, `leo-ux-principles`, `leo-design-review`, `leo-testing`
- **Backend:** `leo-ddd-fcis`, `leo-aws-lambda-hono-sst`
- **Context and CI:** `leo-skill-installation` (weigh per-session token cost), `leo-fix-ci` (parallel CI diagnose-and-fix)
- **Git flow by repo roles:** `leo-preflight` (report-only checks before a ticket), `leo-hotfix`, `leo-backport` and `leo-promote` (typed skills); they read the base, integration and release branches and the tool keys from the repo's `## Orchestrator` section (concepts in `leo-vocabulary`).
- **Generalized (repo keys, from the Plannix skills):** `leo-ship` (ship a PR end to end by repo roles), `leo-triage-errors` (error-monitoring triage), `leo-tracking-audit` (analytics plan, implement, audit), `leo-feature-strategy` (idea to decided PRD page), `leo-feature-ops` (PRD page to tracker work), `leo-support-deflection-wiki` (support-center articles for the inbox AI agent), `leo-e2e-spec-drift`, `leo-stored-shape-migration`, `leo-cfn-export-removal`, `leo-full-wipe-stage`; each reads its tools and paths from the repo's `## Orchestrator` keys (concepts in `leo-vocabulary`).
- **Shell and environment:** `leo-shell-safety` (destructive and background commands, env files, hook scripts, zsh and BSD quirks)
- **Working style:** `leo-engineering-principles`, `leo-debugging-and-verification`, `leo-git-and-release-workflow`, `leo-agent-working-style`, `leo-monorepo-and-dependencies`
- **Session:** `leo-check-learnings`, `leo-triage-insights`
- **Plannix feature work (`leo-plannix`):** `leo-px-prototype-with-votes` (after `leo-feature-strategy`, before `leo-feature-ops`)
- **Orchestration and review:** `leo-orchestrator-playbook` (long-form steps of the orchestrator agent), `leo-apply-pr-comments` (turn review comments into rules, then apply them)
- **Test corpus and strategy:** `leo-test-audit` (strategy, corpus and import-time modes)
- **Setup:** `leo-bootstrap` (installs missing prerequisites)
- **Superpowers fallback:** `leo-superpowers-fallback` (coverage map and stand-ins when `superpowers` is absent)
- **Plannix workflows (moved from `~/.claude`; the `leo-px-*` ones now live in `plugins/leo-plannix/skills/`):** `leo-conventions-review`, `leo-declutter`, `leo-team-comms`, `leo-px-prototype-feature-page`, `leo-px-refactor-wealth-pillar`, `leo-unattended-workflows`, `leo-rebase-stacked-pr`
- **Coders:** `leo-coder-workflow` (research, scope, test-first, verify and report rules shared by every coder agent)
- **Ported from personal commands:** `leo-whats-next` (report-only: open PRs, runs, worktrees, ranked next actions) in `leo`; `leo-storybook-run` (free port, narrowed globs, story links) and `leo-px-e2e-refresh-audit` (re-list, classify and republish the E2E Spec Audit artifact) in `leo-plannix`.
- **Design references:** `leo-design-refs` (Mobbin and Refero references, user-invoked; the reference-first method is in its references). `leo-working-with-cinema-milano` carries the code style, frontend, module (DDD) and workflow rules that used to live in Cinema Milano's `.claude/rules`; its `add-cinema` adapter skill stays in that repo.
- **Wiki curation:** `leo-curate-wiki` (propose and approve wiki updates from raw sources, user-invoked) reads the repo's `Wiki ...` keys; Plannix's values and Italian layout are in `leo-working-with-plannix` → `references/wiki-plannix.md`.
- **Ported from `~/.claude`:** `leo-pb` (progress bar, user-invoked by name) and `leo-component-library-extraction` (extract, set up and audit a component library; long detail in references) in `leo`; the optional `leo-orchestrator-sync` plugin (skill `leo-orchestrator-sync` plus a SessionStart stale-check hook) layers a personal orchestrator on a repo's own one.
- **Design motion and method:** `leo-design-motion` (animation decisions, easing, springs, gestures, performance, reduced motion) is written from the same ideas as the third-party apple-design and emil-design-eng skills; `leo-design-refs` carries the reference-first method as a reference.
- **Generalized from repo rules (concepts in `leo-vocabulary`):** `leo-frontend-data-flow` (persisted cache allowlist, no navigation in effects, save-then-close, fault and slow-response e2e), `leo-frontend-performance` (perceived speed), `leo-react-components` → `references/loading-states.md` (one loading state, the `Loading` story) and `leo-testing` → `references/test-value.md` (classify a red, weakening a test, catch log, critical journeys). Plannix values are in `leo-working-with-plannix` → `references/plannix-keys.md`.
- **Stack skills from repo style guides:** `leo-tanstack-router` (code-based routes, layout guards, typed navigation, the link wrapper); the link-wrapper and dynamic-string rules are also in `leo-react-components` and `leo-storybook-and-i18n`, and the `Formatter settings` key is in `leo-vocabulary`.
- **Third-party skills (vendored with licences):** the `leo-third-party` plugin holds `find-skills` (vercel-labs/skills, MIT) and the `tech-resume-optimizer`, `resume-ats-optimizer` and `cover-letter-generator` skills (paramchoudhary/resumeskills, MIT); sources and licences are listed in `plugins/leo-third-party/THIRD-PARTY.md`.
