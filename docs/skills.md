# Skills and agents

Agents (preloaded skills per agent are in `plugins/leo/agents/`): `leo-reviewer`, `leo-backend-coder`, `leo-frontend-coder`, `leo-fullstack-coder`, `leo-orchestrator`, `leo-codemod-reviewer`.

- **Language and schemas:** `leo-typescript-core`, `leo-zod-schemas`
- **Frontend:** `leo-react-components`, `leo-react-query-and-forms`, `leo-storybook-and-i18n`, `leo-nextjs`, `leo-ux-principles`, `leo-ui-design-completeness-evaluation`, `leo-design-review`, `leo-design-designer`, `leo-testing`
- **Backend:** `leo-ddd-fcis`, `leo-aws-lambda-hono-sst`
- **Context and CI:** `leo-skill-installation` (weigh per-session token cost), `leo-fix-ci` (parallel CI diagnose-and-fix)
- **Git flow by repo roles:** `leo-preflight` (report-only checks before a ticket), `leo-hotfix`, `leo-backport` and `leo-promote` (typed skills); they read the base, integration and release branches and the tool keys from the repo's `## Orchestrator` section (map in `leo-git-and-release-workflow` → `references/repo-concepts.md`).
- **Working style:** `leo-engineering-principles`, `leo-debugging-and-verification`, `leo-git-and-release-workflow`, `leo-agent-working-style`, `leo-monorepo-and-dependencies`
- **Session:** `leo-check-learnings`, `leo-triage-insights`
- **Plannix feature work (`leo-plannix`):** `leo-px-feature-strategy`, `leo-px-feature-ops`, `leo-px-prototype-with-votes`
- **Orchestration and review:** `leo-orchestrator-playbook` (long-form steps of the orchestrator agent), `leo-apply-pr-comments` (turn review comments into rules, then apply them)
- **Test corpus and strategy:** `leo-test-corpus-evaluation-and-optimization`, `leo-test-strategy-audit`
- **Setup:** `leo-bootstrap` (installs missing prerequisites)
- **Superpowers fallback:** `leo-superpowers-fallback` (coverage map and stand-ins when `superpowers` is absent)
- **Plannix workflows (moved from `~/.claude`; the `leo-px-*` ones now live in `plugins/leo-plannix/skills/`):** `leo-conventions-review`, `leo-declutter`, `leo-px-tracking-quality`, `leo-px-comms`, `leo-px-prototype-feature-page`, `leo-px-refactor-wealth-pillar`, `leo-px-stored-shape-migration`, `leo-unattended-workflows`, `leo-px-intercom-fin-wiki`, `leo-optimize-test-import-time`, `leo-rebase-stacked-pr`
- **Coders:** `leo-coder-workflow` (research, scope, test-first, verify and report rules shared by every coder agent)
