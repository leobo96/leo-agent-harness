---
name: leo-tracking-audit
description: Use when auditing, planning or implementing product-analytics tracking for a feature, or when asked whether a flow's tracking works, scores or reconciles. Three modes (plan, implement, audit) with a scorecard; needs the repo's `Analytics` key and its tracking guidelines.
---

# Tracking quality

Keys come from the repo's `## Orchestrator` section (`references/repo-concepts.md` in `leo-git-and-release-workflow`): `Analytics` (the tool; no value means say so and stop), `Analytics projects` (prod and non-prod), `Tracking guidelines` (the repo's event rules and schema locations). Read the guidelines before touching events. Tool calls and traps are in the tool's file under `references/` (`references/mixpanel.md`). Three modes: pick one, or run them in order for a new feature: plan, implement, audit. Also `Tracking hook` (the hook components call to emit events).

## Mode 1: Plan
Start from the questions the team will ask, not from the UI. For every feature write a table: question | events | properties needed | funnel or insight that answers it. The minimum event set for any flow:
1. Entry, each step entered, each step completed, terminal success, terminal failure, abandon or exit.
2. Time: a duration (or an entry and exit pair) wherever "how long" or "where stuck" is a question; a funnel's average time between two events is not dwell time.
3. A failure event for every mutation and upload, with a stable reason or step enum.
4. One stable entity id on every event of the flow.

Rule out these traps in the plan:
- Deduplicated "first view" events cannot measure revisits or dwell; pair them with an unconditional entry event.
- Skip-if-unchanged submit paths still emit: add a prefilled or changed flag so real work is distinguishable from pass-through.
- Two code paths emitting the same event drift apart: one emission path per event.
- No financial values in events (money is integer cents), enums from the shared constants, no variable data in event names.

## Mode 2: Implement
Follow the guidelines' quick start (name, schema, union, fire through the repo's tracking hook, type check). Server-fired events use the server tracker. Add a test asserting each event fires exactly once per user action, including the unchanged-skip and error paths. Verify on the non-prod project before the PR (live events or a query: property presence and types). Tracking ships in the feature PR, not after it.

## Mode 3: Audit (production QA through the tool)
Run against the prod project over the last 30-90 days, then fill the scorecard.
1. **Inventory:** events matching the domain word, including inactive ones, against the schema file: in code but missing in the tool (never fire or blocked), in the tool but not in code (dead or stale), undescribed.
2. **Funnel:** entry, success, downstream, 30-day conversion window; record step conversion and average time.
3. **Time to completion:** a time-to-convert chart; when it errors, fall back to the funnel averages and say so.
4. **Per-step drop-off:** step viewed to step submitted, broken down by the step property. A near-zero average between them means the timing is not real dwell.
5. **Reconciliation:** unique users of viewed against submitted per step. Submitted above viewed means a dedup or a second emission path; find it with a grep of the event name outside schemas and tests.
6. **Failure events:** zero volume is ambiguous (no failures, or never fires): trigger one on the non-prod project to prove it.
7. **Sample size:** state N; under about 30 users, report the numbers as anecdotes.

### Scorecard (0-10, each line with evidence)
| Area | Weight | 10 means |
|---|---|---|
| Funnel coverage | 2 | every step and terminal state tracked, one id throughout |
| Time to completion | 1.5 | median and p90, not just average |
| Stuck-point analysis | 2 | dwell per step, revisit-safe, abandon signal |
| Data integrity | 1.5 | counts reconcile, one emission path per event |
| Failure observability | 1.5 | every failure proven to fire, alert on zero volume |
| Schema and governance | 1.5 | typed, no money values, descriptions verified in the tool |

## Output
Lead with the score and the top 3 gaps, then the ranked fixes with hour estimates. Do not change code in audit mode; propose a plan and wait.
