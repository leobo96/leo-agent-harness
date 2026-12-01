# Tracking on Plannix

Values for `leo-tracking-audit` beyond the keys in `plannix-keys`.

- Re-read before touching events: `.docs/raw-sources/packages/tracking/TRACKING_GUIDELINES.md` (add or modify events, naming, properties) and `.claude/rules/tracking.md` (`useTracking()` only; events reach Mixpanel through analytics-api, never the browser SDK).
- Schemas: `packages/tracking/src/types/events/<domain>-events.schema.ts`, names in `eventNames.schema.ts`, the union in `event.schema.ts`. Page-view events are route-mapped in `apps/web/src/@/common/utils/analytics/page-view-events.tsx`. Server-fired events use `serverTrack()`; FE-only schemas join `eventsListSchema`.
- Mixpanel EU org `2307029`, prod `4063900`, non-prod server-side `4027017`. No business context is configured, so `Get-Business-Context` returns empty. Load the Mixpanel MCP tools through ToolSearch first.
- Money in events is integer cents; enums come from `px-const`.
- Reference run: the roadmap flow scored 6.5 on 2026-11-11 (funnel 8.5, time 7, stuck 4, integrity 6, failures 5, schema 8).
