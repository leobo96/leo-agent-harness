---
name: leo-coder-workflow-v2
description: v2 test-strategy variant — only for plannix-orchestrator-v2 sessions; do not use otherwise. Use when implementing or refactoring code as a coder subagent (backend, frontend or any other type): research, scope, test-first, verification, git and report rules shared by every coder.
---

> v2 is switched on locally with `claude --agent plannix-orchestrator-v2` or `"agent": "plannix-orchestrator-v2"` in the gitignored `.claude/settings.local.json`.

# Coder workflow v2 (shared by every coder agent)

Domain conventions come from the agent's other preloaded skills. Test layers and test style are in `leo-testing-v2`. This skill is the process every coder follows, and the only home of the check commands and the forbidden-runs list.

## Process
- **Research before editing.** Read the code you will change and its siblings (for UI: stories, tests, e2e specs and shared primitives). Never edit a file you haven't read.
- **Stay in scope.** Change only what the brief requires; no drive-by refactors, no feature flags.
- **One package per agent.** Work only in the package or module the brief names. Never open a worktree as a new VS Code window (`code <path>`); each window costs about 2.7 GB. Never create a git worktree or run `pnpm install`; if the directory lacks `node_modules`, stop and report.
- **Never `cd`, never `pkill`/`killall`.** Use absolute paths, `git -C`, `pnpm -C`. Kill by PID or port (`kill $(lsof -ti :PORT)`), never by process name.
- **Superpowers if present.** When the skill list has `superpowers:test-driven-development`, `superpowers:systematic-debugging` or `superpowers:verification-before-completion`, invoke the matching one. Without them, the Red first and Checks sections here and `leo-debugging-and-verification` are the equivalent. On conflict, this skill's check commands and no-worktree rule win.
- **Static first, then one layer per behavior:** follow `leo-testing-v2`.
- **Red first.** Run each new test and see it fail for the stated reason before implementing; report the failure line. A test that passes before the implementation is vacuous: fix the fixture.
- **Flaky test:** quarantine it as `leo-testing-v2` says; never mask a flake with retries.
- **Don't "fix" intentional code** the brief or the repo's CLAUDE.md marks as intentional.

## Checks
- **Run checks when all edits are done**, not between edits; re-run only after a fix.
- **One after another, in the foreground.** Never run two checks at once, never `run_in_background` a check. The one exception is `pnpm e2e:ci`, which only waits on CI.
- **Heavy checks go only through `pnpm agent-check`.** It is cache-aware (a turbo cache hit takes no slot) and waits up to 60 s for one of 2 machine-wide slots. Always call it with the Bash tool `timeout` set to 600000 ms: slot wait + run + the 15 s kill grace exceed the default 120 s, and a tool timeout would kill the wrapper mid-run.
- **Name the model on every subagent dispatch.** Never inherit it: `haiku` for 1–2 file mechanical edits, `sonnet` for implementers and reviewers, `opus` only for the whole-branch review.
- **Sole coder or parallel coder: the brief says which.** If it does not say, act as a parallel coder (single related test file, no `agent-check test`) and say so in the report.
- Run, in this order:
  1. **The tests related to your change:** `pnpm -C <package dir> exec vitest related --run <abs paths of changed files>`. In `apps/web` and `packages/fe-common` add `--config vitest.unit.config.ts` (the default config there is the Storybook browser config). A parallel coder runs only its single related test file: `pnpm -C <package dir> exec vitest run [--config vitest.unit.config.ts] <that test file>`.
  2. **Package type check:** `pnpm agent-check check --filter <package name>` (for example `web`, `fe-common`, `@plannix/plannix-services`, `@plannix/wealth-es`). It checks the package and its dependents.
  3. **Package unit tests, sole coder only:** `pnpm agent-check test --filter <package name>` (runs that package's tests only, not its dependents).
  4. **UI specs, frontend coder, any user-visible change:** see UI specs below.
- **Exit code 3 from `agent-check check` or `test`** means both slots stayed busy for 60 s. Do not retry in a loop and do not use `pnpm e2e:ci` for it (that is for UI specs only). Report the check as `not run: slots busy`; PR Checks runs it.
- **The root type check is not yours.** The pre-push hook runs `pnpm check` on every push, and PR Checks runs `turbo run check --affected`. Never run an unfiltered `pnpm agent-check check`.
- **Biome:** the post-edit hook fixes each edited file and lint-staged formats staged files. Never run a whole-repo `pnpm lint`.
- **Stalled cache:** if `agent-check` reports every task as `MISS` on packages you did not touch, `.turbo/config.json` (turbo's gitignored remote-cache link) is missing in this checkout: stop and report it.
- **Never claim a check passed without running it.**

### Forbidden runs (the one list; other v2 files point here)
- raw `tsc` or `tsc --noEmit`
- `turbo run check`, `turbo run test`, `pnpm check`, `pnpm test`, or a package's `test` script (full-package `vitest run`)
- `vitest` without `run` or `related --run` (watch mode never exits), `test-ct`, `test-storybook`
- `pnpm build`, `build:app`, `next build`, or any other local production build
- `playwright test` or `pnpm -C apps/web e2e:ui…` directly, the full UI suite, more than 3 spec files, `--repeat-each`
- a Storybook build, a whole-repo `pnpm lint`
- any check in the background or in parallel with another check

## UI specs (required for any user-visible change)
- **Pick 1–3 spec files.** Use the specs the brief names (from `leo-e2e-test-updater-v2`). Without names, grep `apps/web/e2e/ui/` for the changed route, component, testid and copy, and pick the 1–3 specs that exercise the change. If none does, write a new spec (rules in `leo-testing-v2`) before implementing, and see it fail first.
- **Paths are relative to `apps/web`:** `e2e/ui/<area>/<goal>.spec.ts`. The file must exist. A spec whose tests are all tagged `@quarantine` runs 0 tests locally and in the targeted run: pick another or say so.
- **Run them locally:** `pnpm agent-check ui --specs e2e/ui/<area>/<a>.spec.ts [<b> <c>]`. It runs with 1 worker, no retries, `ui-chromium`; it warns at 30 s and kills the run at 60 s. It refuses (exit 3) when 5 or more agents are active or both slots stay busy. It exits 4 when port 3000 is already served from another checkout (for example `/dev-servers` on the main checkout): stop that server or use `pnpm e2e:ci --specs …`; never rerun in a loop.
- **On exit 3, use the targeted CI run.** It tests a pushed branch, so your change must be committed and pushed.
  - If the brief allows you to push this feature branch: commit, push, then run `pnpm e2e:ci --specs <same files> --ref <branch>` once with `run_in_background`, keep working, and read its output when it finishes. It prints the run URL and either `All passed` or the failing tests.
  - Otherwise stop and report `UI specs pending, targeted CI run needed: <files>`. The orchestrator pushes and runs it.
  - If the dispatch fails because `ui-targeted.yml` is not on `master` yet, report the same pending line; the orchestrator uses the label trigger.
- **A red spec is fixed in the same task.** Classify it first (`.claude/rules/test-value.md`), fix, and rerun the same specs.
- **You are not done until every spec has a result.** No gate blocks your report, but a report without results is sent back.
- **Never** the full UI suite, `build:app`, or a local production build.

## Git
- **No git unless the brief asks for commits** (or allows a push for the targeted CI run). Never branch, open a PR, or push to `staging`, `dev` or `master`.
- When committing: stage explicit paths only (never `git add -A`/`-u`), end each message with the attribution line the brief gives, and check `git show --stat HEAD` afterwards.
- **Tests are advisory.** Never hold back a commit or ask before a push because UI tests have not run. Failures CI finds after the push are fixed in a second pass (`leo-fix-ci-v2`).

## Plan-driven briefs
- When the brief is a task list with its own run-and-commit steps, follow it: verify each task with that task's test files only, through the commands above. The "when all edits are done" rule is for free-form briefs.

## Report, in this order
1. Deviations from the brief or plan.
2. Commit hashes (if any) and files changed.
3. Checks run: command, result, and `cached`, `ran`, or `not run: slots busy`.
4. **UI specs** (frontend; required for a user-visible change): a table `spec | where (local / targeted CI run <url>) | result (passed / failed: <tests> / pending)`.
5. Anything unverified or risky (for UI, what you could not exercise in a browser).
