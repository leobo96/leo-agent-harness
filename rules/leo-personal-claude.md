# Leo personal guidance (portable)

Import from `~/.claude/CLAUDE.md`; not injected by the plugin (see README). Project CLAUDE.md and `.claude/rules/` override it wherever they conflict.

## Git safety

Worktree/cwd drift and blanket staging have caused real accidents (206-file mis-push to a shared branch, deleted untracked files). Guard against both:

- **Absolute paths everywhere.** Bash cwd silently reverts to the harness default between calls — never trust an earlier `cd`. Prefer `git -C /abs/path <cmd>`; background Bash always runs from the primary repo, so use the package manager's directory flag with the absolute path (e.g. `pnpm -C /abs/worktree`). Lead long/background commands with `pwd`.
- **Never `git add -A`/`-u` for scoped work** — stage explicit paths only. After committing, eyeball `git show --stat HEAD`; `git add a b c` stages NOTHING if even one pathspec doesn't match (e.g. a `git mv`-renamed path).
- **Before destructive git** (`rm`, `branch -D`, `worktree remove`, push): verify `pwd` + `git worktree list`, confirm merge status (incl. squash-merges), and eyeball the `To … <branch>` line after push.
- **No `git stash` for "does this fail clean?" checks** — pop can restore an unrelated stash and cleanup then deletes untracked files. Use a temp `git worktree add` instead.
  Same ban applies under lint-staged, whose stash cycles silently revert in-progress edits.
- **Never read an exit code through a pipe or a trailing `echo`.** `$?` after `A | B` is B's,
  after `A; echo "EXIT=$?"` is echo's, so a failing typecheck reads green. Run the command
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
  waits for the user's explicit yes. Only orientation (locating files, launching Storybook,
  opening the page) precedes the list. A red *test* is the exception: investigate-and-fix
  stays the default.
- **Falsify with ground truth.** Try to disprove the root cause with prod DB queries,
  cloud logs, or the error-monitoring event payload before writing a fix or reverting work.
- **Prod tickets: logs and data first.** On customer reports, go to logs and production data
  early, unprompted; if the error monitor (the Orchestrator section's `Error monitoring`) is inaccessible, fall back to the logs at once.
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
  (next PR in the series, an open review comment, a dirty worktree, a tracker issue), one line
  with a time estimate. Start it only on the user's yes, never on the branch under CI.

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
  region (`aws sts get-caller-identity`; the read-only profile and region live in the user's personal CLAUDE.md or memory) and print the exact path queried. Error-monitoring and
  prod investigations state the environment tag being filtered on.


## Scope

- **Plan before code, then wait for "go".** Before writing code, give a 5-bullet plan:
  scope (which modules), architecture choice with 1 alternative, whether behavior
  changes, tests you'll add, and PR split. Don't write code until the user says "go". Small = one module, at most 3 files, no new abstraction, dependency, schema, persisted shape or infra change: state a one-line plan and proceed.
- **Checkpoint ticket work in `.claude/handoff/<ticket>.md`** (primary repo, never a worktree
  that cleanup deletes): done so far, open PRs/branches/worktrees, open design questions, an exact next-step kickoff prompt. Update after each PR.
- **No feature flags, rollout gates, or config toggles unless I explicitly ask.**
  Default to YAGNI — ship the change directly.
- **Refactors don't change behavior** unless I ask; tests must pass before and after. A
  worthwhile behavior change gets proposed separately, never committed inside the refactor.
- **Refactors stay inside the modules the current PR or ticket touches.** No codebase-wide
  extension unless asked.

General engineering principles (OOP, architecture, simplicity, surgical changes): skill `leo-engineering-principles`.
