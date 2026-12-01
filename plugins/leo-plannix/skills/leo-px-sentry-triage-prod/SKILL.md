---
name: leo-px-sentry-triage-prod
description: Use when listing and categorizing unresolved Sentry issues across prod environments; runs the local triage script.
---

# Sentry Prod Triage

List and categorize unresolved Sentry issues across **every prod environment**, ranked by user/revenue impact. Read-only by default — never resolve, ignore, or assign unless the developer explicitly asks this turn.

Org slug: `plannix-inc`. Default window: **7 days**.

## Run it

```
node "${CLAUDE_PLUGIN_ROOT}/scripts/leo-sentry-triage.mjs"
```

| Argument the developer passes | Flag |
|---|---|
| (none) | — errors only |
| `all` / `include noise` / `include logs` | `--all` |
| "last 24h" / "last 30d" | `--period 24h` / `--period 30d` |

The script prints the finished table and rollup. **Relay its output; don't re-derive it.** It already handles env discovery, the per-env union, short-ID dedup, the error-vs-log filter, the never-drop exceptions, and P0–P3 ranking.

Credential: `~/.claude/.sentry-triage-token` (user token, `sntryu_`, scopes `org:read` `project:read` `event:read`). If the script reports a wrong token type, mint a **user** token at https://sentry.io/settings/account/api/auth-tokens/ — the org page issues `sntrys_` tokens, which carry no read scopes.

## What the script encodes

Background for reading its output or changing it — not steps to perform by hand.

- **Prod envs are discovered, never assumed.** Plannix's tag values are stage-prefixed (`prod`, `common-prod`, `vercel-production`); a bare `environment:production` matches nothing. Multiple `environment:` clauses AND together, so it queries one env at a time and unions. Bucket mapping: `prod` → prod (backend/API), `common-prod` → CDN, `vercel-production` → FE.
- **`aws-backend` is excluded** via `!project:aws-backend` — a decommissioned project for the legacy SST `common` app, and the only real inhabitant of the `production` env value. Its underlying stack (`prod-common-SaltEdgeCallbackStack`) is unmanaged and still takes live SaltEdge traffic, so its issues are real but not actionable here; retirement is tracked separately. Exclude by project, never by hardcoding the env name — `production` is registered on `backendv2` too.
- **Error-vs-log comes from the event's `Type`**, fetched per issue. `issue.category:error` does NOT distinguish `captureException` from `captureMessage`.
- **Never-drop exceptions** survive even as `Type: default`, tagged with a "why": `issue.priority:high` (Sentry's model weighed signals beyond the error/log split) and DLQ/dead-letter issues (a message landing in a DLQ means a consumer failed after retries — weight by the payload's domain; a DLQ'd Stripe event outranks a DLQ'd analytics one).
- **Rate limits are handled, not swallowed.** The per-issue type lookup 429s under load; it retries with `Retry-After` backoff at concurrency 5, and anything still unverified is **kept** and flagged `⚠ type unverified` rather than silently dropped into the excluded count. A silent drop would hide a thrown error — treat that flag as "needs a manual look".
- **Severity is user/revenue impact, not event count.** A 679-event self-healing log is P3; a thrown error with users is P1+.

## Deep-dive (only where the verdict needs it)

Triage is breadth. Pull `get_sentry_resource` via the Sentry MCP only for issues whose disposition depends on event detail — the loudest, the revenue/checkout path, anything user-facing. Don't rabbit-hole the long tail.

## Has a fix already shipped? (only if asked)

- **Git:** the deployed prod SHA is in any recent prod event's `release` tag. `git merge-base --is-ancestor <fix-sha> <release-sha>` — a **YES is authoritative**; a **NO is inconclusive**, since Plannix squash-merges feature PRs so the original SHA is never an ancestor downstream. Fall back to Sentry signals.
- **Sentry:** `get_issue_activity` (via `execute_sentry_tool`) shows `set_resolved_in_release`, `referenced_in_commit`, `set_regression`, prior notes, and ignore history. A `set_regression` after a `set_resolved_in_release` = a shipped fix that recurred, distinct from a hand `set_resolved` with no code fix.
- Watch for an **in-flight sweep**: a recent bulk `set_unresolved` at one timestamp means someone is mid-triage — surface it and coordinate rather than acting.

## Mutating (only on explicit request)

`update_issue` via the Sentry MCP is the only write; the script is read-only.

- **`resolved`** — fix deployed to prod (git-confirmed). **`resolvedInNextRelease`** — merged, deploy-pending. **`ignored` + `ignoreMode`** — expected noise.
- Prefer **`untilEscalating`** over `forever` for baseline-firing noise; reserve `resolved` for things that have actually stopped (a baseline-firing issue re-regresses within hours).
- Sentry **can't switch ignore-mode in one call** — set `unresolved` first, then `ignored` with the new mode.
- Forever-ignored issues without per-issue lookups: `is:ignored substatus:archived_forever environment:<env>`.
- Pass a `reason` so it lands in the activity feed; verify a bulk op with a re-query.

## Output

Relay the script's table and rollup as-is. Keep it scannable in under a minute — no per-issue essays, no closing offer to dig deeper. If the developer wants detail on one issue, they'll ask.
