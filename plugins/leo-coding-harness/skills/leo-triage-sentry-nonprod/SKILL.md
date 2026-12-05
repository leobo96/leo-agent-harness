---
name: leo-triage-sentry-nonprod
description: Use when listing and triaging unresolved NON-PROD error-monitoring issues (staging, dev, personal stages), grouped by stage then category, to catch regressions before promotion; report-only. Prod is `leo-triage-sentry-prod`.
argument-hint: "[window in days (default 7), or stage names to keep]"
---

# Triage non-prod error-monitoring issues

Run `leo-triage-sentry-prod`'s `references/triage-errors.md` with the **non-prod** scope: the `Non-prod environments` keys, minus `Excluded projects`. Ask which stages matter before ranking, because personal sandboxes are mostly noise. `$ARGUMENTS`: a number = the window in days (default 7); stage names = the stages to keep. Tool specifics: `leo-triage-sentry-prod` → `references/sentry.md`.

1. **Run it.** When the repo sets a `Triage script`, run it for the non-prod scope and relay its table; otherwise follow `triage-errors.md` "Run it" steps 2 to 4.
2. **Rank per its "Non-prod" rule:** group by stage, then category. Say loudly any staging error that is absent from prod, because it is a likely pre-promotion regression. Test-data crashes, half-finished features and other people's personal stages are low.
3. **Read-only.** Never resolve, ignore or assign unless the user asks this turn. A fix for a finding goes through `leo-triage-sentry-prod` step 1 onwards (plan, then the umbrella after the go).

## Output

The table and a rollup in under a minute: no per-issue essays, no closing offer to dig deeper.
