---
description: Turn the findings already in this conversation (Sentry triage, audit, review) into a root-caused fix plan shaped as an umbrella PR — report-only, no branch until Leo says yes
---

# Plan fixes (umbrella PR)

Input = the findings already in this conversation (e.g. `/leo:leo-px-sentry-triage-prod` output, an audit, a review). If there are none, run the matching triage first. **Read-only until Leo approves** — no branch, worktree, PR, or code.

Umbrella rule: multi-PR work that deploys independently gets one umbrella PR into `staging` plus sub-PRs. "Ship" on a sub-PR = squash it into the umbrella, with no back-port. PRs that must deploy in order get `HOLD` and target `staging` directly.

## Steps

1. **Pull evidence per finding.** Event detail (Sentry `get_sentry_resource`), the failing invocation's logs (CloudWatch via the read-only `Connection 3` profile, `AWS_REGION=eu-central-1`, timestamps in UTC), the code path on `origin/staging`. Inspect the running system before the source.
2. **Cluster by root cause, not by title.** One message can surface as several issues (the effect error, the aggregate, the DLQ arrival); merge them.
3. **Per cluster: ranked hypotheses + the cheapest read-only check that would disprove each — then run those checks.** Typical: release vs fix-commit ancestry (`git merge-base --is-ancestor`), Stripe/DynamoDB/AC reads, Lambda config and event-source mappings, Sentry event counts by release/user via the REST API. A check that needs a prod secret or write becomes "step 0" of its sub-PR instead.
4. **Assign each cluster one disposition:**
   - **Umbrella sub-PR**: code fix that deploys with the others, no ordering.
   - **`HOLD` → `staging` direct**: needs a deploy order or prerequisite (secret, env var, another service first).
   - **Ops step for Leo**: AWS/Stripe/AC action I can't take with read-only access (orphans, backfills, redrives).
   - **Sentry-only action**: already fixed or external noise (resolve in release, ignore `untilEscalating`), with the evidence.
5. **Write the plan** to `.claude/plans/leo-<topic>-<YYYY-MM-DD>.md`: TL;DR table (cluster → issues → disposition), then one section per cluster with evidence, hypotheses → falsifiers, the change (files), red-first tests, and ops/Sentry follow-ups. End with "Skipped / not checked".
   - No customer emails, names, or user IDs in the file — link the Sentry issue instead.
   - Never plan a `Fixes <ID>` footer for an issue that groups more than this root cause.
   - Recovery re-runs only the failed effect, never a whole multi-effect envelope.
6. **Stop and ask via AskUserQuestion**: approve umbrella + sub-PR split, and which sub-PR's step 0 to run first. Nothing past this point without a yes.

## Output

TL;DR table, the plan path, then the AskUserQuestion. No per-issue essays in chat — the plan file holds the detail.
