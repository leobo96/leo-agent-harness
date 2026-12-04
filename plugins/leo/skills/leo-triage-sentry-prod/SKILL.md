---
name: leo-triage-sentry-prod
description: Use when triaging unresolved PROD error-monitoring issues (ranked by user and revenue impact), or when findings (triage, audit, review) need root-causing and one umbrella PR with one sub-PR per fix: plans first, builds only after the user says yes.
argument-hint: "[error-monitoring issue ids, or empty = the findings in this conversation]"
---

# Triage prod error-monitoring issues, then plan fixes (umbrella PR)

Input = `$ARGUMENTS` if given, else the findings already in this conversation (e.g. an error-monitoring triage output, an audit, a review). If there are none, list the unresolved error-monitoring issues of every `Prod environments` entry (`references/triage-errors.md`, prod scope; non-prod is `leo-triage-sentry-nonprod`) for the last 30 days and use those. **Read-only until the user approves** — no branch, worktree, PR, or code.

Umbrella rule: multi-PR work that deploys independently gets one umbrella PR into the Base branch plus sub-PRs. "Ship" on a sub-PR = squash it into the umbrella, with no back-port (when the Orchestrator section sets an Integration branch). PRs that must deploy in order get `HOLD` and target the Base branch directly.

## Steps

1. **Pull evidence per finding.** Event detail with the tag breakdown by environment and release (the `Error monitoring` tool), the failing invocation's logs (the `Log store`, via the read-only cloud profile and region from the user's personal CLAUDE.md or memory, timestamps in UTC), the code path on `origin/<Base branch>`. Inspect the running system before the source.
2. **Cluster by root cause, not by title.** One message can surface as several issues (the effect error, the aggregate, the DLQ arrival); merge them.
3. **Per cluster: ranked hypotheses + the cheapest read-only check that would disprove each — then run those checks.** Typical: release vs fix-commit ancestry (`git merge-base --is-ancestor`), reads of the external systems involved (payments, database, CRM), Lambda config and event-source mappings, error-monitoring event counts by release/user via its API. A check that needs a prod secret or write becomes "step 0" of its sub-PR instead.
4. **Assign each cluster one disposition.** Environment tells a lot: personal-stage (named in the user's personal CLAUDE.md or memory) and the repo's non-prod Environments noise is usually test data or config, not a code fix. Dispositions:
   - **Umbrella sub-PR**: code fix that deploys with the others, no ordering.
   - **`HOLD` → Base branch direct**: needs a deploy order or prerequisite (secret, env var, another service first).
   - **Ops step for the user**: A cloud or third-party action I can't take with read-only access (orphans, backfills, redrives).
   - **Error-monitoring-only action**: already fixed or external noise (resolve in the next release, or ignore until it escalates), with the evidence.
5. **Write the plan** to `<Plans folder>/leo-<topic>-<YYYY-MM-DD>.md`: TL;DR table (cluster → issues → disposition), then one section per cluster with evidence, hypotheses → falsifiers, the change (files), red-first tests, and ops/error-monitoring follow-ups. End with "Skipped / not checked".
   - No customer emails, names, or user IDs in the file — link the error-monitoring issue instead.
   - Never plan a `Fixes <ID>` footer for an issue that groups more than this root cause.
   - Recovery re-runs only the failed effect, never a whole multi-effect envelope.
6. **Ask via AskUserQuestion, only after every cluster is investigated** (step 3 done for all, not just the first; a check blocked on a prod secret or write is listed as that sub-PR's step 0, not a reason to ask early). Report the findings first, then ask: approve the umbrella + sub-PR split, and which sub-PR's step 0 to run first (recommended first). Nothing past this point without a yes. After the yes, read `references/execute-umbrella.md`.

## Output

Findings per cluster (one line each, from the investigation), the TL;DR table, the plan path, then the AskUserQuestion. No per-issue essays in chat — the plan file holds the detail.

## Also covers
- **Triage error-monitoring issues:** When listing and categorizing unresolved error-monitoring issues: read `references/triage-errors.md`.
- **Error-monitoring tool specifics:** When the triage needs the tool's query and field details: read `references/sentry.md`.
