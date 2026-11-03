# leo

Leo's TypeScript coding preferences, grouped by technology, plus his working style.

| Layer | What | Where |
|---|---|---|
| Always loaded (~1.8KB) | Core principles and working agreement, injected at SessionStart | `rules/leo-core.md` |
| On demand | One skill per technology or topic (+ `references/`) | `skills/*` |
| Post-edit checks | Grep-level style checks and the prerequisite gate | `scripts/leo-check-ts-core.sh`, `scripts/leo-prereqs.py` |
| Workflow guards | Block blanket `git add`/`git stash` and foreground worktree deletes, ask before lockfile edits, typecheck before `git push`, `scripts/leo-link-team-skills.sh` links a repo's `.agents/skills` into `.claude/skills` (only repos with a root `check` script), report the pushed SHA and leftover dev-server ports | `scripts/guard-*.sh`, `leo-pre-push-typecheck.sh`, `report-*.sh` |
| Lint | Biome GritQL plugins with bad/good fixtures | `biome-plugins/` |
| Prerequisites | Utils, guard tests, test doubles and configs the rules assume exist | `prereqs/` |
| Agents | `leo-rules-reviewer`, `leo-be-guidelines-auditor`, `leo-copy-conformance-reviewer`, `leo-e2e-test-updater`, `leo-secrets-exposure-reviewer` (read-only reviewers), `leo-backend-coder`, `leo-frontend-coder`; each preloads the matching `leo-*` skills (verified: plugin subagents preload the plugin's own skills by short or namespaced name) | `agents/` |
| Commands | `/leo:leo-add-rule` adds a bullet to a skill and mirrors it into the repo's `.agents/skills` copy (edit only); `/leo:leo-explore-grit-hook-opportunities` finds rules a Grit rule or hook could enforce (report only); `/leo:leo-retarget-branch` moves a branch and PR to another base; `/leo:leo-frontend-diff-audit` audits a frontend diff; `/leo:leo-convert-interaction-test` turns call assertions into result assertions; `/leo:leo-create-linear-issue` authors a two-part Linear issue; `/leo:leo-new-module` and `/leo:leo-new-es-module` run (and install) the module generators | `commands/`, `scripts/leo-add-rule.py` |
| Regression suite | Frontmatter, manifest, hook checks, scan + gate, add-rule, Grit | `tests/run.sh [biome-binary]` |

## Skills
- **Language and schemas:** `leo-typescript-core`, `leo-zod-schemas`
- **Frontend:** `leo-react-components`, `leo-react-query-and-forms`, `leo-storybook-and-i18n`, `leo-nextjs`, `leo-ux-principles`, `leo-testing`
- **Backend:** `leo-ddd-fcis`, `leo-aws-lambda-hono-sst`
- **Context and CI:** `leo-skill-installation` (weigh per-session token cost), `leo-fix-ci` (parallel CI diagnose-and-fix)
- **Working style:** `leo-engineering-principles`, `leo-debugging-and-verification`, `leo-git-and-release-workflow`, `leo-agent-working-style`, `leo-monorepo-and-dependencies`
- **Setup:** `leo-bootstrap` (installs missing prerequisites)

## Prerequisites
`prereqs/manifest.json` lists each util with a content-grep detector. At SessionStart the plugin reports what the repo lacks; when an edit relies on a missing one a PostToolUse gate tells Claude to create it first (once per session per id). The `leo-bootstrap` skill installs from `prereqs/templates/<id>/` after one confirmation. `prereqs/INVENTORY.md` documents where to place each, how to implement it, a usage example, and how to verify it.

Per-repo overrides: `.claude/prereqs.json` → `{ "<id>": { "path": "...", "ignore": true } }`.

## Try it
`claude --plugin-dir /path/to/leo`
