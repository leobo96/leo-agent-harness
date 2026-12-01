---
name: leo-debugging-and-verification
description: Use when asked to fix or investigate a bug or failing test, to prove something exists, is still used or is gone (a repo-wide search, logs, data), or before claiming work is done, fixed or passing (typecheck, lint, tests, UI checks).
---

# Debugging and verification

**Base process: `superpowers:systematic-debugging`** (bug, test failure, unexpected behavior) and **`superpowers:verification-before-completion`** (before claiming done). Invoke them first and follow them; the sections after the fallback are the user's overrides and additions, and they win on conflict (above all: report the root-cause findings and wait for the go-ahead before editing code). When the superpowers skills are not in the skill list, use the fallback below instead.

## Fallback process (only when `superpowers:systematic-debugging` is absent)
Iron law: no fix without a root cause.
1. Read the error and stack trace completely. Reproduce it reliably; if you cannot, gather more data instead of guessing.
2. Check what changed: diff, recent commits, dependencies, config, environment.
3. In a multi-component flow, instrument each boundary (what enters, what leaves), run once, and find the failing layer. Trace a bad value backwards to where it originates and fix it there, not at the symptom.
4. Find a working example of the same thing and list every difference from the broken one.
5. Test one hypothesis at a time with the smallest possible change; never stack fixes.
6. Write the failing test first, make one fix, verify. After 3 failed fixes stop and question the design instead of trying a fourth.

## The user's overrides and additions to debugging
- **Proof is a command, quoted.** Never claim something "doesn't exist" or "is still used" without running the query or a repo-wide grep, and paste that exact command verbatim in the final answer (a fenced block), never only a description of what you searched.
- **Hypotheses before edits.** On any bug, however obvious, state the top 5 hypotheses ranked by likelihood and the cheapest falsifying test for each before touching code. A fix without a stated root cause is a guess.
- **Inspect the running system before the source.** Live DOM and computed styles, CI logs for the exact SHA, actual response bodies beat reading files; source is the fallback.
- **Time-box the hunt.** After ~4 dead-end theories, stop and report what was ruled out. A handoff beats a longer detour.
- **Report, then wait for the go-ahead.** Hypotheses and findings go in the response; code waits for an explicit yes. Only orientation (locating files, opening the page) precedes the list. A red *test* is the exception: investigate-and-fix stays the default.
- **Falsify with ground truth.** Try to disprove the root cause with prod DB queries, the `Log store` or the error-monitoring event payload before writing a fix or reverting work.
- **Logs: the `Log store` first.** Check any log question (prod tickets, staging, a suspected backend warning) in the `Log store` before the `Error monitoring` tool, with prod data early and unprompted; its logs only hold what the backend forwards, so an empty result there proves nothing.
- **Root cause before a hotfix.** Check upstream payloads (e.g. a provider's response) before shipping a symptom patch.
- **Take the customer's report at face value.** Don't reinterpret the field or metric they name.
- **"Fixed" needs runtime evidence, not just a commit.** A fix commit can be undeployed or cover a different path. Before marking a monitored issue fixed, check it stopped firing (last-seen predates the deploy, volume ~0); a still-firing issue stays open.
- **Red before green.** A bug's reproduction is a failing test. New tests must fail first, then pass; check the fixture actually exercises the branch (vacuous passes have happened).

## Verification standard (additions to `superpowers:verification-before-completion`; without it the first bullet is the whole rule)
Never claim a fix works from static reading alone.
- **Before declaring work complete**, run the narrowest documented typecheck, lint and tests for what changed, with the commands the project documents (CLAUDE.md, README, package scripts, Makefile), never guessed ones; a coder follows `leo-coder-workflow` → `references/checks.md` and never runs the root commands. If a check cannot run, say why and what is unverified. Never claim tests pass unless you ran them.
- **UI changes**: run the Storybook story or dev server and exercise the interaction (filters, search, sorting, pagination, form submit) before saying it's done. Green typecheck and green CI are not sufficient.
- **Codemods and bulk rewrites**: typecheck plus the affected suite after EVERY batch (~10 files, committed separately) unless the user said "complete all, then check together", and re-read 3 affected files before trusting a scripted rewrite.
- **Secrets / SSM**: before concluding a parameter is missing, confirm the account and region (`aws sts get-caller-identity`) and print the exact path queried.
- **Error-monitoring and prod investigations** state the environment tag being filtered on.
- **Never read an exit code through a pipe or trailing `echo`** (`leo-shell-safety`): a masked exit is a false "verified".
- **Measure CPU, not wall time, for a perf change:** a CI runner has about 2 slower cores, so a laptop mispredicts it. Time `user+sys` before and after, and scale by one real CI run.
- **Validate a counter against raw output before reporting it:** a count identical across rows is counting the wrong thing (75 unused-suppression warnings read as plugin hits).
- **A new HTTP route is not done until called over HTTP on a deployed stage;** a `{"message":"Not Found"}` 404 is the API Gateway, not the app.
- **Fan-out codemods:** land the lint rule that detects the pattern first, split by package into batches of ~30 files, brief each agent to change only that pattern with no behavior change and to list skipped files, then run one separate review that greps for leftover or disguised instances before the PR.
- **A report that says "done" lists, in the same message, everything planned but skipped, deferred or left on purpose, with counts.** Never present a partial pass as the whole one: the user reads "done" as every row of the plan applied, and finds the gap only when a number does not match.

## References
- `references/verify-before-asserting.md`: stale sources (memory, plans, explorer agents), reading and reproducing, tests as evidence (false RED, dead-gate oracle, behavior preservation), branch and CI health, tooling and environment traps (shell, pnpm/TS errors, error-monitoring triage).
- `references/hosting-and-scheduling-gotchas.md`: dropped scheduled runs, previews behind host auth, curl-blocking sites, store limits.
