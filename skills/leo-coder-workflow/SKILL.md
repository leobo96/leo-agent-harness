---
name: leo-coder-workflow
description: Use when implementing or refactoring code as a coder subagent (backend, frontend or any other type): research, scope, test-first, verification, git and report rules shared by every coder.
---

# Coder workflow (shared by every coder agent)

Domain conventions come from the agent's other preloaded skills. Test layers and test style are in `leo-testing`. This skill is the process every coder follows, and the only home of the check commands and the forbidden-runs list.

## Process
- **Brief and report files.** When the brief names a brief file, read it first as the task text. When it names a report file, write the final report there as well as returning it.
- **Work only in the worktree the brief names.** A sub-PR coder in an umbrella is the exception: the brief gives it the umbrella branch and says to create its own detached worktree. There you do not install dependencies and run no package-wide tests and no type check (the orchestrator checks in the umbrella after every landing, and a red result comes back to you before the next landing). Red-first stays the default: when the brief says how dependencies resolve (by default a link to the umbrella's `node_modules`, or a filtered offline install), run only your single related test file and report the failure line; when it does not, skip the run and say in the report what each new test should fail on. Commit with hooks off, land the sub-PR as the brief and `leo-git-and-release-workflow` describe, and ALWAYS remove your worktree after a verified landing (leave it and report if landing failed).
- **Research before editing.** Read the code you will change and its siblings (for UI: stories, tests, e2e specs and shared primitives). Never edit a file you haven't read.
- **Stay in scope.** Change only what the brief requires; no drive-by refactors, no feature flags.
- **One package per agent.** Work only in the package or module the brief names. Never open a worktree as a new VS Code window (`code <path>`); each window costs about 2.7 GB. Except for the sub-PR worktree above, never create a git worktree or run the package manager's install; work in the directory the brief names, and if it lacks `node_modules`, stop and report.
- **Never `cd`, never `pkill`/`killall`.** A `cd` (alone or in a compound) prompts whenever it leaves the working dirs; use absolute paths, `git -C` and the package manager's directory flag (e.g. `pnpm -C`). Kill by PID or port (`kill $(lsof -ti :PORT)`), never by process name.
- **Superpowers if present.** When the skill list has `superpowers:test-driven-development`, `superpowers:systematic-debugging` or `superpowers:verification-before-completion`, invoke the matching one (feature or fix, bug or test failure, before claiming done). Also load `leo-debugging-and-verification` for the user's overrides and additions. Without the superpowers skills, the Red first and Checks sections here and that skill's Fallback process are the equivalent. On conflict, this skill's check commands and no-worktree rule win.
- **Load `leo-testing` (Skill tool) before writing or changing any test.** Static first, then one layer per behavior: follow it. Assert each behavior at exactly one layer, the cheapest that can fail for that reason; never repeat an assertion at two layers.
- **Ask before guessing, escalate when stuck.** If the brief's requirements, approach or dependencies are unclear, ask before starting. Stop and report `BLOCKED` or `NEEDS_CONTEXT` (what you tried, what you need) when the task needs an architectural decision the brief did not make, restructuring the brief did not anticipate, or you keep reading files without progress. Bad work is worse than no work.
- **Never dispatch subagents.** Do all of the task's work yourself, above all never spawn a reviewer for your own work: review is the controller's job and runs after your report.
- **E2E tests are written to their planned score.** Each e2e test you write has a class (core, extra, other) and a target from the plan: core is 10/10 (one claim, visible outcome, role locators, no poll, hermetic), so split a test rather than stack assertions. Self-score every test with the `leo-testing` rubric before reporting and list `test | class | score | fix` in the report.
- **Red first.** Run each new test and see it fail for the stated reason before implementing; report the failure line. A test that passes before the implementation is vacuous: fix the fixture. (A Playwright spec is the exception: see UI specs.)
- **Flaky test:** quarantine it out of the gating suite with an owner and a deadline, then fix or delete it; never mask a flake with retries. The repo's `## Orchestrator` section ("Flaky tests") or test rules may set the deadline and tracking (`leo-testing`).
- **Don't "fix" intentional code** the brief or the repo's CLAUDE.md marks as intentional.
- **Resolve environment before measuring.** The shell is zsh: quote globs and use arrays. With several worktrees running, confirm which dev-server or Storybook port is yours.
- **If a repo skill or command covers the task, invoke it instead of calling the underlying MCP/CLI directly:** house style and decisions live in the skill, and raw output looks plausible but misses them.
- **Run destructive commands (remove, destroy, delete-*) in the foreground only, never nohup or `&`:** an interrupt cannot stop a detached process. After an interrupt verify live state, do not assume it stopped.

## Checks
- **Run checks when all edits are done**, not between edits; re-run only after a fix.
- **One after another, in the foreground.** Never run two checks at once, never `run_in_background` a check.
- **Heavy checks:** run the narrowest check yourself (filtered to the package, 1-2 workers, never the full suite, never more than one heavy job at a time). Give the Bash call a generous `timeout` (600000 ms) so a tool timeout does not kill the run mid-way.
- **Sole coder or parallel coder: the brief says which.** If it does not say, act as a parallel coder (single related test file, no package-wide test run) and say so in the report.
- Run, in this order:
  1. **The tests related to your change:** the repo's Related-test command (Orchestrator key; detected from the lockfile and package.json scripts when unset; e.g. `pnpm -C <package dir> exec vitest related --run <abs paths of changed files>`). Where a package's default vitest config is a browser config (e.g. a Storybook one), use its unit config (`--config <unit config>`). A parallel coder runs only its single related test file (e.g. `pnpm -C <package dir> exec vitest run <that test file>`).
  2. **Package type check** (the repo's Typecheck command, Orchestrator key; detected when unset), filtered to your package (checks the package and its dependents). Use the package's own filtered type check; for e2e specs, the e2e tsc through that same filtered check.
  3. **Package unit tests, sole coder only:** that package's tests only, not its dependents.
  4. **Biome on the touched files only** (the post-edit hook already fixes each edited file).
- **If a check cannot run locally,** do not retry in a loop. Report it as not run; PR Checks runs it.
- **The root type check is not yours.** The pre-push hook runs the root Typecheck command on every push (e.g. `pnpm check`), and the PR gate runs it on affected packages. Never run an unfiltered type check. (Where a brief or plan explicitly says to run the root typecheck once after the last commit as a pre-push simulation, do exactly that, once.)
- **Biome:** lint-staged formats staged files. Never run a whole-repo Lint command (autofix or not).
- **Stalled cache:** if a turbo run reports every task as `MISS` on packages you did not touch, `.turbo/config.json` (turbo's gitignored remote-cache link, copied from the primary repo) is missing in this checkout: stop and report it instead of waiting.
- **Completion contract.** Complete only when the brief's steps ran, the checks passed in this session, and the report carries the status line. Never claim done or passing without evidence (the command and its result in the report).

### Forbidden runs (the one list; other files point here)
- raw `tsc` or `tsc --noEmit`
- the root Typecheck command (e.g. `pnpm check`), the root test command (`pnpm test`), `turbo run check`/`turbo run test`, or a package's `test` script (full-package `vitest run`)
- `vitest` without `run` or `related --run` (watch mode never exits), `test-ct`, `test-storybook` (browser-mode component tests are retired)
- any `build` or `build:*` script (Plannix: `build:app`), `next build`, or any other local production build
- `playwright test` and the repo's e2e scripts (`E2E values` key), except ONE spec file you wrote or changed, run singly with at most 2 workers on the repo's dev server (`leo-testing` -> E2E runs). Context runs, several specs in one run, more workers, `--repeat-each` and the full UI suite need the orchestrator's consented proposal
- a Storybook build, a whole-repo Lint command
- any check in the background or in parallel with another check

## UI specs
- **UI changes update the tests that cover them:** stories, and the repo's page-level e2e specs (fix the specs the change breaks, write a new spec when none covers a user-visible change). Page-level behavior goes in e2e, not a page component test. Follow `leo-testing`.
- **No new component tests (CT).** They are retired from CI; cover new behavior with a unit test or a UI spec. Only a design-system primitive in the shared UI package with no page to test through may get one. In any new test, do not assert geometry or callback spies; assert the visible result.
- **Copy:** no inline copy in components; use the repo's message or glossary files. Copy assertions in tests are taken from them, never retyped.
- **Check specs statically too:** the filtered package type check includes the e2e folder; Biome on the touched files.
- **Run each spec you wrote or changed, one spec file at a time, at most 2 workers, right after writing it, without asking.** Start the repo's dev server first and kill it by PID after (also any Storybook you start). In the report, give each spec's result, or "not run" with the reason.
- Context runs, several specs in one run, more workers and any build are the orchestrator's proposal to the user: see `leo-testing` -> E2E runs.

## Git
- **No git unless the brief asks for commits.** Never branch, push, open a PR, or touch the repo's Base, Integration or Release branch (Orchestrator keys).
- When committing: stage explicit paths only (never `git add -A`/`-u`), end each message with the attribution line the brief gives, and check `git show --stat HEAD` afterwards.
- **Tests are advisory.** Never hold back a commit or ask before a push because UI specs have not run. Failures CI finds after the push are fixed in a second pass (`leo-fix-ci`).

## Plan-driven briefs
- When the brief is a task list with its own run-and-commit steps, follow it: verify each task with that task's test files only, through the commands above. The "when all edits are done" rule is for free-form briefs.
- **The whole-branch final review is the load-bearing gate:** per-task reviews are blind to composition regressions, so name the seam risk in the brief (merging two calls can widen a swallow-vs-propagate scope). Before flipping swallow to propagate at a shared save, grep every caller; batch callers need per-item isolation.

## Self-review before reporting
Read your own diff once: every requirement in the brief implemented, nothing beyond it (YAGNI), names accurate, tests assert behavior not mocks, no stray warnings in test output. Fix what you find, then report.

## Report, in this order
0. **Status line first:** `DONE`, `DONE_WITH_CONCERNS`, `BLOCKED` or `NEEDS_CONTEXT`, one line of why when not `DONE`.
1. Deviations from the brief or plan.
2. Commit hashes (if any) and files changed.
3. Checks run: command and result.
4. **Specs written or changed:** each spec file with its run result, or "not run" and why (frontend, user-visible change).
5. Anything unverified or risky (for UI, what you could not exercise in a browser).
