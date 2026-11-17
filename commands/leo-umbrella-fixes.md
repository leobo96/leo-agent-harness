---
description: Deep-investigate a set of findings (Sentry issues, audit, review) and plan one umbrella PR with one sub-PR per fix
argument-hint: "[Sentry issue ids, or empty = top unresolved by event count]"
---

Deep investigate all the findings in scope and prepare an umbrella PR into `staging` that groups one sub-PR per fix.

Scope: $ARGUMENTS (if empty, use the findings already in this conversation; if there are none, list the top unresolved Sentry issues by event count across all environments for the last 30 days and use those).

1. Run the `leo-plan-fixes` skill: root-cause every finding with evidence (Sentry event detail, tag breakdown by environment/release, CloudWatch via the read-only `Connection 3` profile, code on `origin/staging`). Cluster by root cause, rank hypotheses with a read-only falsifier each, and run the checks.
2. Give each cluster one disposition: umbrella sub-PR, `HOLD` direct to staging, ops step for Leo, or Sentry-only action (resolve/ignore with the evidence). Environment tells a lot: personal-stage (`leonardo`), dev, staging and preview noise is usually test data or config, not a code fix.
3. Write the plan to `.claude/plans/leo-<topic>-<date>.md` and stop with AskUserQuestion to approve the umbrella and sub-PR split.
4. After the user's go: create the umbrella branch and draft PR into `staging`, then one coder per sub-PR (branch off the umbrella, PR into the umbrella, `leo-backend-coder-v2` / `leo-frontend-coder-v2`), reviewers on each, squash the sub-PRs into the umbrella (they never reach staging). STOP there: leave the umbrella ready with green checks and ask the user. Merging the umbrella into `staging`, the back-port to dev and the Linear updates happen only after the user explicitly says to ship it. Approving the plan or the split is NOT consent to merge into staging, and neither is an earlier `/goal` consent, which covers only that goal's own work.

Rules: read-only until the user approves; no customer data in plan files or PR bodies; every fix gets a red-first test or a stated reason it has none; never plan a `Fixes <ID>` footer for an issue that groups more than one root cause.
