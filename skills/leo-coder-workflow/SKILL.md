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
This section moved to `references/checks.md` (includes: Forbidden runs (the one list; other files point he). Read it before working on this topic.

## UI specs
This section moved to `references/ui-specs.md`. Read it before working on this topic.

## Git
- **No git unless the brief asks for commits.** Never branch, push, open a PR, or touch the repo's Base, Integration or Release branch (Orchestrator keys).
- When committing: stage explicit paths only (`leo-git-and-release-workflow` § Git safety), end each message with the attribution line the brief gives, and check `git show --stat HEAD` afterwards.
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
