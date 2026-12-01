# Mixpanel specifics

- Load the Mixpanel MCP tools through ToolSearch first. The org and project ids come from the repo's `Analytics projects` key (a prod project and a non-prod server-side project).
- If the workspace has no business context configured, `Get-Business-Context` returns empty; do not rely on it.
- Inventory: `Get-Events` with `query` set to the domain word, `active_only: false`, `include_details: true`.
- Funnels: `Run-Query` with `chartType: steps`, entry to success to downstream, `conversionTime` 30 days. Time to convert: `chartType: ttc` (it has errored; fall back to the steps funnel averages and say so).
- Drop-off: a funnel from step viewed to step submitted with `breakdowns` on the step property.
- Reconciliation: insights on unique users of viewed against submitted per step.
- Live checks on the non-prod project: `Get-Live-Events` or `Run-Query`; confirm property presence and types before the PR.
- Before any direct post, fetch the target project's token with `Get-Project-Token` and compare hash prefixes; never trust a token's file of origin.
