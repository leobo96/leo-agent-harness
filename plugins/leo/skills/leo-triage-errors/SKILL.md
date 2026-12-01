---
name: leo-triage-errors
description: Use when listing and categorizing unresolved error-monitoring issues across the repo's production or non-production environments, ranked by impact, or when asked whether a fix already shipped and whether to resolve an issue. Read-only unless the user asks to change an issue; needs the repo's `Error monitoring` key.
---

# Error triage

Keys come from the repo's `## Orchestrator` section (`references/repo-concepts.md` in `leo-git-and-release-workflow`): `Error monitoring` (the tool; no value means say so and stop), `Error monitoring org`, `Prod environments`, `Non-prod environments`, `Excluded projects`, and `Triage script` when the repo ships one. Tool calls and gotchas are in the tool's file under `references/` (`references/sentry.md`). Default window 7 days; accept an override. Read-only: never resolve, ignore or assign unless the user asks this turn.

## Run it
1. When `Triage script` is set, run it and relay its table; do not re-derive it.
2. Otherwise discover the environments with the tool (never assume names), keep the set that matches the requested scope (prod: every `Prod environments` entry; non-prod: the rest, asking which stages matter, because personal sandboxes are noise), drop `Excluded projects`, query one environment at a time and union by issue ID.
3. Separate thrown errors from logged messages by each event's type, never by the issue category. Keep anything the tool marks high priority and any dead-letter issue even when it looks like a log.
4. Handle rate limits: retry with the server's backoff, and keep and flag (`type unverified`) whatever you could not verify instead of dropping it.

## Rank
- **Prod:** by user and revenue impact, not event count: a self-healing log with thousands of events is low, a thrown error with users is high.
- **Non-prod:** group by stage first, then category. A staging error that is absent from prod is a likely pre-promotion regression (say it loudly); test-data crashes, half-finished features and other people's personal stages are low.

## Has a fix shipped? (only when asked)
- **Git:** the deployed release is in a recent event's release tag. A fix SHA that is an ancestor of it (`git merge-base --is-ancestor`) is authoritative yes; a no is inconclusive when the repo squash-merges.
- **Tool activity:** a regression after a resolved-in-release means a shipped fix that recurred. A bulk reopen at one timestamp means someone is mid-triage: surface it and coordinate.

## Changing an issue (only on explicit request)
Resolve only what is deployed to prod and git-confirmed; use resolved-in-next-release for merged but not deployed; ignore expected noise with the tool's until-escalating mode rather than forever; pass a reason, and verify a bulk change by re-querying.

## Output
Keep it scannable in under a minute: the table and a rollup, no per-issue essays, no closing offer to dig deeper.
