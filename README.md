# leo

Leo's TypeScript coding preferences, grouped by technology, plus his working style.

**Layout:** `.claude-plugin/marketplace.json` (the `leo-local` marketplace), `plugins/leo/` and `plugins/leo-plannix/` (the two plugins), `tests/`, `docs/`. Every path in the tables below is relative to `plugins/leo/` unless it starts with `plugins/`, `tests/` or `docs/`.

**Two plugins in one marketplace (`leo-local`):** `leo` (`plugins/leo/`, generic) and `leo-plannix` (`plugins/leo-plannix/`, the Plannix-specific `leo-px-*` skills, `leo-working-with-plannix`, and the Sentry triage script). `leo-plannix` depends on `leo`, so installing it installs `leo` too. Its slash names are `/leo-plannix:<skill>`; `leo`'s are `/leo:<skill>`. A test fails if the generic plugin ever names a `leo-plannix` skill.

| Layer | What | Where |
|---|---|---|
| Always loaded (~2.5KB) | Core principles and working agreement, injected at SessionStart | `rules/leo-core.md` |
| On demand | One skill per technology or topic (+ `references/`) | `skills/*` |
| Post-edit checks | Grep-level style checks and the prerequisite gate | `hooks/leo-check-ts-core.sh`, `hooks/leo-prereqs.py` |
| Workflow guards | Block blanket `git add`/`git stash` and foreground worktree deletes, ask before lockfile and tracked-migration edits, typecheck before `git push`, `bin/leo-link-team-skills.sh` links a repo's `.agents/skills` into `.claude/skills` (only repos with a root `check` script), report the pushed SHA and leftover dev-server ports, warn when the local base branch (from CLAUDE.md, else origin/HEAD) is behind its remote and when a merging PR has no tracker key or shares files with another open PR | `hooks/leo-guard-*.sh`, `leo-pre-push-typecheck.sh`, `leo-report-*.sh` |
| PR, push and CI guards | Block force-push to protected branches and `--no-verify`, and `gh pr merge` while CI is pending or failing (`# skip-ci-gate` bypasses); ask on destructive `aws`/Stripe live calls; block tracker moves to a `Human-only statuses` value | `leo-guard-force-push.sh`, `leo-merge-ci-gate.sh`, `leo-guard-aws-stripe-destructive.sh`, `leo-guard-tracker-status.sh` |
| PR and shell guards (registered) | `gh pr create` needs `--draft` and an allowed base, a parent or multiple tracker keys in a PR, prod `curl` writes (`LEO_PROD_HOST_PATTERN`) and `pkill`, watch-mode `test-ct`. Inert where the repo sets no matching Orchestrator key | `leo-guard-pr-create.sh`, `leo-guard-pr-parent-key.sh`, `leo-guard-prod-curl-pkill.sh`, `leo-guard-test-invocation.sh` |
| Advisory nudges | Warn on merge/cleanup from a dirty tree or inside a worktree, list dirty worktrees at SessionStart, flag straight apostrophes in glossary/locale copy | `leo-check-merge-preconditions.sh`, `leo-check-worktree-clean.sh`, `leo-check-italian-apostrophe.sh` |
| Lint | Biome GritQL plugins with bad/good fixtures | `biome-plugins/` |
| Prerequisites | Utils, guard tests, test doubles and configs the rules assume exist | `prereqs/` |
| Agents | (see also "Moved from `~/.claude`" below) `leo-reviewer` (read-only, one pass), `leo-backend-coder`, `leo-frontend-coder`, `leo-fullstack-coder`, `leo-orchestrator`, `leo-codemod-reviewer` (read-only leftovers and scope check after a bulk rewrite); each preloads the matching `leo-*` skills (verified: plugin subagents preload the plugin's own skills by short or namespaced name) | `agents/` |
| Commands | (more under "Moved from `~/.claude`" below) `/leo:leo-add-rule` adds a bullet to a skill and mirrors it into the repo's `.agents/skills` copy (edit only); `/leo:leo-explore-grit-hook-opportunities` finds rules a Grit rule or hook could enforce (report only); `/leo:leo-retarget-branch` moves a branch and PR to another base; `/leo:leo-frontend-diff-audit` audits a frontend diff; `/leo:leo-convert-interaction-test` turns call assertions into result assertions; `/leo:leo-create-linear-issue` authors a two-part Linear issue; `/leo-plannix:leo-px-promote` opens the staging→master draft promotion PR (`dev` → dev→staging, `merged` → verify the prod deploy); `/leo:leo-new-module` (with `es` for an event-sourced subdomain) runs (and install) the module generators | `skills/`, `bin/leo-add-rule.py` |
| Regression suite | Frontmatter, manifest, hook checks, scan + gate, add-rule, Grit | `tests/run.sh [biome-binary]`; `tests/eval-plannix.sh` runs the Plannix evals with the skills loaded (`claude plugin eval ./plugins/leo-plannix` cannot: the sandbox has no `leo` for its dependency) |

**Repo-neutral hooks.** Branch names, tracker keys, hosts and languages come from the `## Orchestrator` keys below or from env (`LEO_PROD_HOST_PATTERN`); a repo that sets none gets the static fallbacks (long-lived branches `main|master|staging|dev|develop`) or an inert hook.


## Repo values (`## Orchestrator` keys)

The plugin carries no repo names. A repo states its values as `- **Key:** value` lines under `## Orchestrator` in its CLAUDE.md; `hooks/leo-lib.sh` reads them (`leo_repo_value`, `leo_repo_token`, `leo_repo_list`). An unset key means the category is not used: hooks stay inert, and flows ask once through AskUserQuestion and suggest saving the answer.

| Group | Keys |
|---|---|
| Branches | `Base branch` (PR target), `Integration branch` (optional; receives a back-port of every base-branch merge), `Release branch` (optional; receives promotion PRs). Promotion and back-port apply only when the last two are set; the protected-branch list is built from the three plus `main`/`master`. |
| Tool categories | `Tracker` (tool name first, e.g. Linear), `Tracker key`, `Human-only statuses` (backticked list), `Status after base merge`, `Error monitoring`, `Analytics`, `Support inbox`, `Deploy host`, `Environments` |
| Commands | `Package manager` (else from the lockfile), `Typecheck command` (else a root `check` script), `Related-test command`, `Lint command`, `Dead-code command`, `Frontend paths`, `E2E values` |
| Language | `Issue language` (default English), `Copy language` (Italian turns on the apostrophe check) |
| Existing | `Routing`, `Conventions skill`, `Review inputs for UI diffs`, `Reviewer`, `Install command for fresh worktrees`, `CI skips drafts`, `Flaky tests`, `Critical journeys` |

Personal values (AWS read-only profile and region, personal stage names, `LEO_PROD_HOST_PATTERN`) live in the user's personal CLAUDE.md or `~/.claude/settings.json`, not in a repo.

## Moved from `~/.claude` (opt-in)
- **Typed skills (formerly commands; every former `commands/` entry is a skill and keeps its slash name; the `leo-px-*` ones are in the `leo-plannix` plugin, as `/leo-plannix:<name>`):** `/leo-plannix:leo-px-cfn-export-removal`, `leo-px-fix-secret-issue`, `leo-frontend-checklist`, `leo-px-full-wipe-stage`, `leo-handoff`, `leo-px-hotfix-to-staging`, `leo-plan-fixes` (also builds the umbrella after the go), `leo-pre-pr` (also lints the PR body), `leo-px-sentry-triage-prod` (runs `plugins/leo-plannix/scripts/leo-sentry-triage.mjs`, which reads a user token from `~/.claude/.sentry-triage-token`) and `leo-px-sentry-triage-nonprod`. Most are Plannix-flavored (stages, `staging`/`dev`, Linear `DEV-` keys, org slug). Also ported from `~/.claude/commands`: `leo-px-backport-staging-dev`, `leo-px-dev-servers` and `leo-prune-landed-branches`; the `leo-px-ship` skill ships a PR; the `leo-px-preflight` skill (overlap, AWS account, worktree ownership) and the `leo-px-e2e-spec-drift` skill (specs a merged src change may have broken) are report-only and agent-invoked (squash-merge, cleanup, back-port); `promote` was already `leo-px-promote`. `leo-px-fix-secret-issue`, `leo-px-full-wipe-stage` and `leo-px-hotfix-to-staging` live under `plugins/leo-plannix/skills/` and run as `/leo-plannix:<name>`; `leo-prune-landed-branches` lives under `skills/` and runs as `/leo:<name>` (all user-invoked only, long steps in `references/`). Not ported: `triage-dependabot` (hard-coded home paths).
- **Agent:** `leo-orchestrator` is the generic, repo-neutral orchestrator: it reads routing, conventions skill and auditors from the repo's CLAUDE.md `## Orchestrator` section. When the repo owns its own orchestrator (for example Plannix's `plannix:orchestrator`), it defers to it, asks once per conflict and saves the answer in a `leo-working-with-<repo>` skill. `leo-release-sequencing` holds the deploy-gate PR split; `leo-git-and-release-workflow` holds the fallback git flow.
- **Rules:** only `rules/leo-core.md` exists, injected at SessionStart by `hooks/leo-load-core.sh`. Everything else that used to be a rule lives in a skill (git and debugging in `leo-debugging-and-verification` and `leo-git-and-release-workflow`, conduct in `leo-engineering-principles`). The Plannix-only tip (duplicate zod versions in the pnpm store) is in `leo-working-with-plannix`.
- **Settings:** plugins cannot ship permissions, model or theme. `python3 bin/leo-install-settings.py [--target PATH] [--dry-run]` sets only the leaf keys in `settings/leo-settings.template.json` (default `~/.claude/settings.json`), backs the file up before a change, writes atomically, writes nothing on a no-op or dry run, and refuses unparsable JSON, and follows a symlinked target so the link stays a link.
  `permissions.defaultMode: auto` is a permission posture and `model`/`theme`/`editorMode` overwrite per-machine choices, so run the installer with `--dry-run` first.
  Installer backups (`settings.json.bak-<ts>`) are full copies and can contain env secrets from the original file, so delete old ones.

## Migration (0.2.0)
Agents merged: `leo-rules-reviewer`, `leo-be-guidelines-auditor`, `leo-copy-conformance-reviewer`, `leo-secrets-exposure-reviewer` and `leo-e2e-test-updater` are replaced by `leo-reviewer`; `-v2` variants no longer exist; `leo-fullstack-coder` is new. Naming: skills, commands and agents tied to Plannix are `leo-px-*`, generic ones `leo-*`; every rename is recorded in `bin/leo-renames.tsv` and applied by `python3 bin/leo-apply-renames.py <path>... [--dry-run]` (run it on every repo or memory folder that references the old names; add a row for each future rename). Renamed: `leo-ship`, `leo-promote`, `leo-hotfix-to-staging`, `leo-backport-staging-dev`, `leo-full-wipe-stage`, `leo-cfn-export-removal`, `leo-fix-secret-issue`, `leo-dev-servers`, `leo-sentry-triage-*`, `leo-stored-shape-migration`, `leo-prototype-feature-page`, `leo-refactor-wealth-pillar`, `leo-intercom-fin-wiki` and `leo-plannix-tracking-quality` now carry `leo-px-`. <!-- renames-skip --> The orchestrator agent is now `leo-orchestrator` (plugin form `leo:leo-orchestrator`), so a repo that vendors an agent named `orchestrator` does not shadow it. Update any CLAUDE.md `## Orchestrator` section, memory or command that names the old agents. Coders run only the one spec file they wrote or changed (at most 2 workers); the orchestrator proposes context runs and anything wider for the user's consent.

## Skills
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

## Authoring skills
One skeleton per kind (rules, procedure, audit), size limits and frontmatter rules: `docs/contributing/skill-skeletons.md`.

Rule to enforcer map: `docs/enforcement.md` lists, for every Grit rule and hook, the skill that states the same rule (or `lint-only` / `hook-only`). It is generated by `bin/leo-enforcement-map.py`; when you add a Grit rule or a hook, add its entry there, and `tests/run.sh` fails if you forget.

## Superpowers: recommended companion, with fallback
`leo` works with the `superpowers` plugin but does not require it. Install it for the full workflow: `claude plugin install superpowers@claude-plugins-official`.

- **Why not a manifest dependency:** `plugin.json` `dependencies` are always hard. A hard dependency would disable `leo` whenever `superpowers` is off, and the fallback would never run.
- **With superpowers:** its skills (brainstorming, writing-plans, TDD, debugging, review, ...) are used, under the user's rules (5-bullet plan and "go" gate, no per-task typecheck, coders never create worktrees, consent only for shared branches).
- **Without it:** `leo-superpowers-fallback` maps each superpowers skill to a stand-in: `leo-coder-workflow`, `leo-debugging-and-verification`, `leo-agent-working-style`, `leo-git-and-release-workflow`, or a compact section in the fallback skill itself (brainstorm, plan, subagent and inline execution, request and receive review, finish a branch, write a skill).
- **Adding a leo skill that overlaps a superpowers one:** add a row to the coverage map in `skills/leo-superpowers-fallback/SKILL.md`.

## Prerequisites
`prereqs/manifest.json` lists each util with a content-grep detector. At SessionStart the plugin reports what the repo lacks; when an edit relies on a missing one a PostToolUse gate tells Claude to create it first (once per session per id). The `leo-bootstrap` skill installs from `prereqs/templates/<id>/` after one confirmation. `prereqs/INVENTORY.md` documents where to place each, how to implement it, a usage example, and how to verify it.

Per-repo overrides: `.claude/prereqs.json` → `{ "<id>": { "path": "...", "ignore": true } }`.

## Install from the local checkout
```
claude plugin marketplace add <path-to-this-repo>
claude plugin install leo@leo-local --scope user
claude plugin install leo-plannix@leo-local --scope user   # Plannix work only; installs leo if missing
```
A local-path marketplace serves the working tree, so uncommitted edits go live; do not combine it with `--plugin-dir` for the same plugin.

## Try it
`claude --plugin-dir /path/to/leo`
