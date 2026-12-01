---
name: leo-px-sentry-triage-nonprod
description: Use when listing and categorizing unresolved Sentry issues across non-prod environments (staging, dev, personal stages).
---

# Sentry Non-Prod Triage

List and categorize unresolved Sentry issues across **non-prod environments** — `staging`, `dev`, `common-dev`, and personal stages (`leonardo`, `edo`, `jimmy`, `dw`, `dw-personal`, …). Read-only by default; never resolve/ignore/assign unless the developer explicitly asks this turn.

Org slug: `plannix-inc`. Default window: **7 days** (accept an override).

**This command shares its mechanics with `/leo-plannix:leo-px-sentry-triage-prod`** — the same env-discovery, per-env-merge, deep-dive, fix-audit, and mutation-guardrail steps apply. Follow that command's Steps 1–4 and its "has a fix shipped?" / "Mutating" sections verbatim, with the non-prod differences below. Don't restate the shared workflow.

## What changes vs. prod

**Step 1 — env selection is inverted.** Run the same `search_events(fields=['environment','count()'])` discovery, then keep every environment whose name **does NOT contain "prod"** (i.e. drop `prod`, `common-prod`, `vercel-production`, `production`). Typical non-prod set: `staging`, `dev`, `common-dev`, and per-developer stages.

**Always exclude the decommissioned `aws-backend` project** (legacy SST `common` app): add `!project:aws-backend` to every query and drop its issues from the result, same as `/leo-plannix:leo-px-sentry-triage-prod`. Never rely on its env name alone.

**Ask which stages the developer cares about** before fanning out — the non-prod set can be large and mostly personal-sandbox noise:
- `staging` — promotion branch, closest to prod → **highest signal**, always include.
- `dev` / `common-dev` — shared integration → include by default.
- Personal stages (`leonardo`, `edo`, `jimmy`, `dw`, …) — one developer's sandbox. Include only the requester's own stage unless asked for all. A crash in someone else's personal stage is usually theirs to see, not a shared concern.

**Step 4 — rank differently.** User/revenue impact barely applies off prod (few or no real users). Instead:
- **Group by stage first**, then by category — a developer scanning this wants "what's broken on staging" vs "what's broken on my stage".
- Prioritize by **"real regression vs. expected dev noise"**: a `staging` error absent from `prod` is a likely pre-promotion regression (surface it loudly — it'll hit prod next). Test-data crashes, half-finished-feature errors, and personal-stage experiments are low priority.
- Flag anything on `staging` that is **new since the last prod release** — that's the pre-promotion risk this triage exists to catch.

**Mutating** — same guardrails, but resolving/ignoring non-prod noise is lower-stakes; still get explicit go-ahead and prefer `untilEscalating` over `forever`.
