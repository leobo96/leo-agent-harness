---
name: leo-debugging-and-verification
description: Use when investigating a bug, failing test, a monitored issue marked fixed, prod or customer ticket, or before claiming work is done, fixed or passing (typecheck/lint/tests, UI checks, codemod batches, secret/SSM lookups).
---

# Debugging and verification

## Debugging discipline
- **Hypotheses before edits.** On any bug, however obvious, state the top 5 hypotheses ranked by likelihood and the cheapest falsifying test for each before touching code. A fix without a stated root cause is a guess.
- **Inspect the running system before the source.** Live DOM and computed styles, CI logs for the exact SHA, actual response bodies beat reading files; source is the fallback.
- **Time-box the hunt.** After ~4 dead-end theories, stop and report what was ruled out. A handoff beats a longer detour.
- **Report, then wait for the go-ahead.** Hypotheses and findings go in the response; code waits for an explicit yes. Only orientation (locating files, opening the page) precedes the list. A red *test* is the exception: investigate-and-fix stays the default.
- **Falsify with ground truth.** Try to disprove the root cause with prod DB queries, CloudWatch or the Sentry event payload before writing a fix or reverting work.
- **Logs: CloudWatch first.** Check any log question (prod tickets, staging, a suspected backend warning) in CloudWatch before Sentry, with prod data early and unprompted; Sentry logs only hold what the backend forwards, so an empty Sentry result proves nothing.
- **Root cause before a hotfix.** Check upstream payloads (e.g. a provider's response) before shipping a symptom patch.
- **Take the customer's report at face value.** Don't reinterpret the field or metric they name.
- **Never claim "doesn't exist" without proof** (historical data, traces, config entries): run a query or grep and show the command.
- **"Fixed" needs runtime evidence, not just a commit.** A fix commit can be undeployed or cover a different path. Before marking a monitored issue fixed, check it stopped firing (last-seen predates the deploy, volume ~0); a still-firing issue stays open.
- **Red before green.** A bug's reproduction is a failing test. New tests must fail first, then pass; check the fixture actually exercises the branch (vacuous passes have happened).

## Verification standard
Never claim a fix works from static reading alone.
- **Before declaring work complete**, run the project's typecheck, lint and tests with the commands it documents (CLAUDE.md, README, package scripts, Makefile), never guessed ones. If a check cannot run, say why and what is unverified. Never claim tests pass unless you ran them.
- **UI changes**: run the Storybook story or dev server and exercise the interaction (filters, search, sorting, pagination, form submit) before saying it's done. Green typecheck and green CI are not sufficient.
- **Codemods and bulk rewrites**: typecheck plus the affected suite after EVERY batch (~10 files, committed separately), and re-read 3 affected files before trusting a scripted rewrite.
- **Secrets / SSM**: before concluding a parameter is missing, confirm the account and region (`aws sts get-caller-identity`) and print the exact path queried.
- **Sentry and prod investigations** state the environment tag being filtered on.
- **Never read an exit code through a pipe or trailing `echo`** (see git-and-release-workflow): a masked exit is a false "verified".
- **Measure CPU, not wall time, for a perf change:** a CI runner has about 2 slower cores, so a laptop mispredicts it. Time `user+sys` before and after, and scale by one real CI run.
- **Validate a counter against raw output before reporting it:** a count identical across rows is counting the wrong thing (75 unused-suppression warnings read as plugin hits).
- **A new HTTP route is not done until called over HTTP on a deployed stage;** a `{"message":"Not Found"}` 404 is the API Gateway, not the app.

## References
- `references/verify-before-asserting.md`: stale sources (memory, plans, explorer agents), reading and reproducing, tests as evidence (false RED, dead-gate oracle, behavior preservation), branch and CI health, tooling and environment traps (shell, pnpm/TS errors, Sentry triage).
