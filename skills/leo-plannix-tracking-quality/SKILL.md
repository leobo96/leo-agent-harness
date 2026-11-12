---
name: leo-plannix-tracking-quality
description: Use when auditing, planning or implementing Mixpanel tracking for any Plannix feature, or when asked whether a flow's tracking works, scoring tracking quality, or answering product questions (time to completion, drop-off, where users get stuck) from Mixpanel. Covers a tracking plan, implementation, prod QA via the Mixpanel MCP, and a 0-10 scorecard.
---

# Plannix tracking quality

Three modes. Pick one, or run them in order for a new feature: **plan -> implement -> audit**.

Ground rules (source of truth, re-read before touching events):
- `.docs/raw-sources/packages/tracking/TRACKING_GUIDELINES.md` (add/modify events, naming, properties)
- `.claude/rules/tracking.md` (`useTracking()` only; events reach Mixpanel only through analytics-api, never the browser SDK)
- Schemas: `packages/tracking/src/types/events/<domain>-events.schema.ts`, names in `eventNames.schema.ts`, union in `event.schema.ts`
- Page-view events are route-mapped in `apps/web/src/@/common/utils/analytics/page-view-events.tsx`

Mixpanel EU org `2307029`. Projects: prod `4063900`, non-prod server-side `4027017`. No business context is configured, so `Get-Business-Context` returns empty; do not rely on it. Load the Mixpanel MCP tools via ToolSearch first.

## Mode 1: Plan

Start from the questions the team will ask, not from the UI. For every feature write a table:

| Question | Event(s) | Properties needed | Funnel/insight that answers it |
|---|---|---|---|

Minimum event set for any flow:
1. **Entry** (started/viewed), **each step entered**, **each step completed**, **terminal success**, **terminal failure**, **abandon/exit**.
2. **Time**: a `duration_ms` (or entry + exit pair) wherever "how long" or "where stuck" is a question. Funnel avg-time between two events is not dwell time.
3. **Failure events** for every mutation and upload, with a stable `reason`/`step` enum.
4. Identity: one stable id (`<entity>_id`) on every event of the flow.

Design traps to rule out in the plan:
- Deduplicated "first view" events cannot measure revisits or dwell. Pair them with an unconditional entry event.
- Skip-if-unchanged submit paths still emit, so add `was_prefilled`/`changed` to tell real work from pass-through.
- Two code paths emitting the same event drift apart. One emission path per event.
- Never put financial values in events; money is integer cents; enums from `px-const`; no variable data in event names.

## Mode 2: Implement

Follow Quick Start in TRACKING_GUIDELINES.md (name -> zod schema -> union -> fire via `useTracking()` -> type check). Then:
- Server-fired events use `serverTrack()`; FE-only schemas join `eventsListSchema`.
- Add or update a test asserting each event fires exactly once per user action, including the unchanged-skip and error paths.
- Verify on project `4027017` before the PR: `Get-Live-Events` or `Run-Query`, check property presence and types.
- Tracking ships in the feature PR, not after it.

## Mode 3: Audit (prod QA via Mixpanel MCP)

Run these against `4063900`, last 30-90 days, then fill the scorecard.

1. **Inventory**: `Get-Events` with `query` = domain word, `active_only: false`, `include_details: true`. Compare against the schema file: events in code but missing in Mixpanel (never fire or blocked), events in Mixpanel but not in code (dead or stale), unverified/undescribed events.
2. **Funnel**: `Run-Query` funnels, `chartType: steps`, entry -> success -> downstream, `conversionTime` 30 days. Record step conversion and avg time.
3. **Time to completion**: `chartType: ttc` (it errored once; fall back to the steps funnel averages and say so).
4. **Per-step drop-off**: funnel step-viewed -> step-submitted with `breakdowns` on the step property. A 0-second avg between viewed and submitted means the timing is not real dwell.
5. **Reconciliation**: insights, unique users of viewed vs submitted per step. Submitted > viewed means a dedup or a second emission path. Find it in code (`grep` the event name outside schema/tests).
6. **Failure events**: zero volume is ambiguous (no failures vs never fires). Trigger one on `4027017` to prove it.
7. **Sample size**: state N. Under about 30 users, report numbers as anecdotes.

### Scorecard (0-10, report each line with evidence)

| Area | Weight | 10 means |
|---|---|---|
| Funnel coverage | 2 | every step and terminal state tracked, one id throughout |
| Time to completion | 1.5 | median and p90, not just average |
| Stuck-point analysis | 2 | dwell per step, revisit-safe, abandon signal |
| Data integrity | 1.5 | counts reconcile, one emission path per event |
| Failure observability | 1.5 | every failure proven to fire, alert on zero volume |
| Schema and governance | 1.5 | typed, no money values, Lexicon verified with descriptions |

Reference run: roadmap flow scored 6.5 on 2026-11-11 (funnel 8.5, time 7, stuck 4, integrity 6, failures 5, schema 8).

## Output

Lead with the score and the top 3 gaps. Then the ranked fixes with hour estimates. Do not change code in audit mode; propose a plan and wait.
