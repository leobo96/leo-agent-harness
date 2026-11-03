# leo-coding-preferences

Leo's TypeScript coding preferences, grouped by technology, plus his working style.

| Layer | What | Where |
|---|---|---|
| Always loaded (~1.8KB) | Core principles and working agreement, injected at SessionStart | `rules/core.md` |
| On demand | One skill per technology or topic (+ `references/`) | `skills/*` |
| Post-edit checks | Grep-level style checks and the prerequisite gate | `scripts/check-ts-core.sh`, `scripts/prereqs.py` |
| Workflow guards | Block blanket `git add`/`git stash` and foreground worktree deletes, ask before lockfile edits, typecheck before `git push` (only repos with a root `check` script), report the pushed SHA and leftover dev-server ports | `scripts/guard-*.sh`, `pre-push-typecheck.sh`, `report-*.sh` |
| Lint | Biome GritQL plugins with bad/good fixtures | `biome-plugins/` |
| Prerequisites | Utils, guard tests, test doubles and configs the rules assume exist | `prereqs/` |
| Commands | `/add-rule` adds a bullet to a skill and mirrors it into the repo's `.agents/skills` copy (edit only); `/explore-grit-hook-opportunities` finds rules a Grit rule or hook could enforce (report only); `/retarget-branch` moves a branch and PR to another base; `/frontend-diff-audit` audits a frontend diff; `/convert-interaction-test` turns call assertions into result assertions | `commands/`, `scripts/add-rule.py` |
| Regression suite | Frontmatter, manifest, hook checks, scan + gate, add-rule, Grit | `tests/run.sh [biome-binary]` |

## Skills
- **Language and schemas:** `typescript-core`, `zod-schemas`
- **Frontend:** `react-components`, `react-query-and-forms`, `storybook-and-i18n`, `nextjs`, `ux-principles`, `testing`
- **Backend:** `ddd-fcis`, `aws-lambda-hono-sst`
- **Working style:** `engineering-principles`, `debugging-and-verification`, `git-and-release-workflow`, `agent-working-style`, `monorepo-and-dependencies`
- **Setup:** `bootstrap` (installs missing prerequisites)

## Prerequisites
`prereqs/manifest.json` lists each util with a content-grep detector. At SessionStart the plugin reports what the repo lacks; when an edit relies on a missing one a PostToolUse gate tells Claude to create it first (once per session per id). The `bootstrap` skill installs from `prereqs/templates/<id>/` after one confirmation. `prereqs/INVENTORY.md` documents where to place each, how to implement it, a usage example, and how to verify it.

Per-repo overrides: `.claude/prereqs.json` → `{ "<id>": { "path": "...", "ignore": true } }`.

## Try it
`claude --plugin-dir /path/to/leo-coding-preferences`
