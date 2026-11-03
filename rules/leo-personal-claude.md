# Leo personal guidance (portable)

Import from `~/.claude/CLAUDE.md`; not injected by the plugin (see README). Project CLAUDE.md and `.claude/rules/` override it wherever they conflict.

## Git safety

Worktree/cwd drift and blanket staging have caused real accidents (206-file mis-push to `dev`, deleted untracked files). Guard against both:

- **Absolute paths everywhere.** Bash cwd silently reverts to the harness default between calls — never trust an earlier `cd`. Prefer `git -C /abs/path <cmd>`; background Bash always runs from the primary repo, so use `pnpm -C /abs/worktree`. Lead long/background commands with `pwd`.
- **Never `git add -A`/`-u` for scoped work** — stage explicit paths only. After committing, eyeball `git show --stat HEAD`; `git add a b c` stages NOTHING if even one pathspec doesn't match (e.g. a `git mv`-renamed path).
- **Before destructive git** (`rm`, `branch -D`, `worktree remove`, push): verify `pwd` + `git worktree list`, confirm merge status (incl. squash-merges), and eyeball the `To … <branch>` line after push.
- **No `git stash` for "does this fail clean?" checks** — pop can restore an unrelated stash and cleanup then deletes untracked files. Use a temp `git worktree add` instead.
  Same ban applies under lint-staged, whose stash cycles silently revert in-progress edits.
- **Never read an exit code through a pipe or a trailing `echo`.** `$?` after `A | B` is B's,
  after `A; echo "EXIT=$?"` is echo's, so a failing `pnpm check` reads green. Run the command
  bare and read the Bash tool's own exit report, or grep the log for the failure signature
  (`error TS`, `Failed:`, `ELIFECYCLE`), or `set -o pipefail`. `${PIPESTATUS[0]}` only on its
  own line. A masked exit is a false "verified".

## Debugging discipline

Applies to any bug, in any repo; project rules cover repo specifics, this covers the general loop.

- **Hypotheses before edits.** On any bug, however obvious, state the top 5 hypotheses ranked
  by likelihood and the cheapest falsifying test for each before touching code. A fix without
  a stated root cause is a guess.
- **Inspect the running system before the source.** Live DOM + computed styles, CI logs for
  the exact SHA, actual response bodies beat reading files; source is the fallback.
- **Time-box the hunt.** After ~4 dead-end theories, stop and report what was ruled out. A
  handoff beats a longer detour.
- **Report, then wait for the go-ahead.** Hypotheses and findings go in the response; code
  waits for Leo's explicit yes. Only orientation (locating files, launching Storybook,
  opening the page) precedes the list. A red *test* is the exception: investigate-and-fix
  stays the default.
- **Falsify with ground truth.** Try to disprove the root cause with prod DB queries,
  CloudWatch, or the Sentry event payload before writing a fix or reverting work.
- **Prod tickets: logs and data first.** On customer reports, go to logs and production data
  early, unprompted; if the error tracker is inaccessible, fall back to the logs at once.
- **Root cause before a hotfix.** Check upstream payloads before shipping a
  symptom patch.
- **Take the customer's report at face value.** Don't reinterpret the field or metric they name.
- **Never claim "doesn't exist" without proof** (historical data, traces, config
  entries) — a query or grep, and show the command.
- **Red before green.** A bug's reproduction is a failing test. New tests must fail first, then pass. Check the fixture
  data actually exercises the branch; vacuous passes have happened.

## Polling and background jobs

- **Never poll with repeated no-op Bash calls.** Block on a single command
  instead. CI: one *background* `gh run watch <id> --exit-status`; foreground
  blocking only for tests (a foreground run with a long timeout). One blocking
  call replaces twenty polls.
- **Resolve CI runs by the pushed SHA**, never bare `gh run list` — it returns
  stale runs. `gh run list --commit $(git rev-parse HEAD)`.
- **Use the CI wait.** Run the watch in the background and propose ONE concrete task meanwhile
  (next PR in the series, an open review comment, a dirty worktree, a Linear issue), one line
  with a time estimate. Start it only on Leo's yes, never on the branch under CI.

## Verification standard

Never claim a fix works from static reading alone.

- **Before declaring work complete**: run the project's typecheck, lint, and tests with the
  commands it documents (CLAUDE.md, README, package scripts, Makefile), never guessed ones.
  If a check cannot run, say why and what is still unverified. Never claim tests pass
  unless you ran them.
- **UI changes**: run the Storybook story / dev server and exercise the interaction
  (filters, search, sorting, pagination, form submit) before saying it's done. Green
  `tsc` and green CI are not sufficient evidence.
- **Codemods and bulk rewrites**: type-check plus the affected suite after EVERY batch (~10
  files, committed separately), and re-read 3 affected files before trusting a scripted rewrite.
- **Secrets / SSM**: before concluding a parameter is missing, confirm the account and
  region (`aws sts get-caller-identity`) and print the exact path queried. Sentry and
  prod investigations state the environment tag being filtered on.


## Scope

- **Plan before code, then wait for "go".** Before writing code, give a 5-bullet plan:
  scope (which modules), architecture choice with 1 alternative, whether behavior
  changes, tests you'll add, and PR split. Don't write code until Leo says "go".
- **Checkpoint ticket work in `.claude/handoff/<ticket>.md`** (primary repo, never a worktree
  that cleanup deletes): done so far, open PRs/branches/worktrees, open design questions, an exact next-step kickoff prompt. Update after each PR.
- **No feature flags, rollout gates, or config toggles unless I explicitly ask.**
  Default to YAGNI — ship the change directly.
- **Refactors don't change behavior** unless I ask; tests must pass before and after. A
  worthwhile behavior change gets proposed separately, never committed inside the refactor.
- **Refactors stay inside the modules the current PR or ticket touches.** No codebase-wide
  extension unless asked.

## Parallel agent dispatch

Before dispatching 2+ agents in parallel, running a multi-module audit, or fanning out a migration, follow `leo-agent-working-style` (minimize fan-out; give each subagent an explicit output contract, and have a separate verifier check auditor findings).


# General engineering principles

Project CLAUDE.md and `.claude/rules/` override these principles wherever they conflict.

## Working agreement

- State assumptions before implementing.
- If the request is ambiguous, ask; do not silently choose an interpretation.
- Before implementing, state the definition of done.
- For features, add tests for requested behavior and important edge cases.
- If a request could mean a small fix or a larger subsystem, ask before building the larger solution.

## Code style

- Avoid nested ternaries, clever one-liners, excessive chaining, and premature abstraction.
- Explain non-obvious business rules with concise comments; do not narrate obvious code.
- Do not force functional style. Use pure functions for small, stateless helpers and calculations.

## Object-oriented design

- Prefer object-oriented design for core domain concepts and stateful behavior.
- Model entities, value objects, services, repositories, adapters, and policies as classes.
- Keep classes small and single-responsibility; prefer composition over inheritance.
- Use interfaces/protocols for polymorphism and dependency boundaries.
- Inject dependencies through constructors; avoid globals and singletons except explicit application-level wiring.
- Keep methods short and intention-revealing; extract private methods instead of nesting logic.
- Do not convert class-based domain logic into utility functions merely to reduce line count.

## Architecture

- Keep domain logic independent from HTTP, databases, frameworks, and external services.
- Dependencies point inward: delivery (HTTP, CLI, UI) and infrastructure (databases, external clients) depend on application/use-case code, which depends on the domain. The domain never imports from delivery or infrastructure.
- Follow the project's existing layer layout and put new code in the layer that owns it; mirror the source structure in tests.

## Simplicity and scope

- Before adding code, check whether existing code, the standard library, the platform,
  or an installed dependency already solves it.
- Do not add new dependencies, wrapper classes, managers, config options, or abstraction
  layers unless they remove real duplication or improve a clear boundary.
- Prefer small edits to existing files over creating new files.
- Do not add speculative features, speculative configurability, or handling for impossible cases.
- If simplicity conflicts with a clear domain boundary, choose the clear boundary and explain the trade-off.

## Surgical changes

- Change only what the request requires, in a bug fix too. If a change would touch more files than the request implies, confirm first.
- Do not reformat, rename, refactor, or “improve” unrelated code.
- Match the existing OOP style, naming, and architecture.
- Remove only code made unused by your own change.
- Mention unrelated issues instead of fixing them without being asked.
- Do not modify generated files, vendored code, migrations, or lockfiles unless explicitly requested.
- After implementing, simplify the code you changed for clarity, preserving behavior exactly; prefer clarity over fewer lines.
