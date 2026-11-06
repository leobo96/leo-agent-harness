---
name: leo-coder-workflow
description: Use when implementing or refactoring code as a coder subagent (backend, frontend or any other type): research, scope, test-first, verification, git and report rules shared by every coder.
---

# Coder workflow (shared by every coder agent)

Domain conventions come from the agent's other preloaded skills. This skill is the process every coder follows.

- **Research before editing.** Read the code you will change and its siblings (for UI: stories, tests and shared primitives). Never edit a file you haven't read.
- **Stay in scope.** Change only what the brief requires; no drive-by refactors, no feature flags.
- **One layer per behavior:** assert each behavior at exactly one layer, the cheapest that can fail for that reason (static, then unit, then UI); never repeat an assertion at two layers.
- **Never `cd`, never `pkill`/`killall`.** A `cd` (alone or in a compound) prompts whenever it leaves the working dirs; use absolute paths, `git -C`, `pnpm -C`. Kill by PID or port (`kill $(lsof -ti :PORT)`), never by process name.
- **Superpowers if present.** When the skill list has `superpowers:test-driven-development`, `superpowers:systematic-debugging` or `superpowers:verification-before-completion`, invoke the matching one (feature or fix, bug or test failure, before claiming done). Without them, this skill's Red first and Verify bullets and `leo-debugging-and-verification` are the equivalent; nothing else to load. On conflict, this skill's per-task verify and no-worktree rules win.
- **Red first.** Run each new test and see it fail for the stated reason before implementing; report the failure line. A test that passes before the implementation is vacuous: fix the fixture.
- **Flaky test:** quarantine it out of the gating suite with an owner and a deadline, then fix or delete it; never mask a flake with retries.
- **Verify.** Run the repo's documented typecheck from the root (never a per-package variant), a Biome check on the changed files only and the affected tests once, when all edits are done, not between edits; re-run only after a fix. Run the typecheck, Biome and unit tests in parallel (background them, then wait), not one after another. Never start a full local production build or a long local e2e run to reproduce a CI failure. Never claim a check passed without running it.
- **Keep checks lean.** No whole-repo `pnpm lint`: a post-edit Biome hook already fixes every edited file and lint-staged formats staged files at commit. Run a lint only when the repo has no lint-staged or pre-commit hook (check `package.json` and `.husky/`). Typecheck once from the root, after all planned commits are done, as a pre-push simulation (the repo typechecks on push); not between commits. Scope tests with `vitest run <changed or related test file>` or `vitest related <changed files>`, never the whole suite; never run Playwright locally (and no browser-mode component tests: they are retired from CI): CI runs the UI suite, so write UI specs as the brief or UI rules require and list them in the Report as written, not run locally. Never create a git worktree or run `pnpm install`; work in the directory the brief names, and if it lacks node_modules, stop and report. If the root typecheck shows 0 cached and runs for minutes, `.turbo/config.json` (turbo's gitignored remote-cache link, copied from the primary repo) is missing in this worktree: stop and report it instead of waiting.
- **Plan-driven briefs.** When the brief is a task list with its own run-and-commit steps, follow it: verify per task with that task's test files only; the root typecheck runs once after the last commit, never per task. The "once, when all edits are done" rule above is for free-form briefs.
- **No git, unless the brief asks for commits.** Never branch, push or open a PR. When commits are requested: stage explicit paths only (never `git add -A`/`-u`), end each message with the attribution line the brief gives, and check `git show --stat HEAD` afterwards.
- **Don't "fix" intentional code** the brief or the repo's CLAUDE.md marks as intentional.
- **Report, in this order:** deviations from the brief or plan; commit hashes (if any); files changed; checks run with their results; anything unverified or risky (for UI, say what you could not exercise in a browser).
