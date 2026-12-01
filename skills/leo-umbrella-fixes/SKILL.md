---
name: leo-umbrella-fixes
description: Use when a set of findings (error-monitoring issues, audit, review) needs deep investigation and one umbrella PR with one sub-PR per fix.
argument-hint: "[error-monitoring issue ids, or empty = top unresolved by event count]"
disable-model-invocation: true
---

# Umbrella fixes

Deep investigate all the findings in scope and prepare an umbrella PR into the Base branch that groups one sub-PR per fix.

Scope: $ARGUMENTS (if empty, use the findings already in this conversation; if there are none, list the top unresolved error-monitoring issues by event count across all environments for the last 30 days and use those).

## Steps

1. Run the `leo-plan-fixes` skill: root-cause every finding with evidence (error-monitoring event detail, tag breakdown by environment/release, CloudWatch via the read-only AWS profile from the user's personal CLAUDE.md or memory, code on `origin/<Base branch>`). Cluster by root cause, rank hypotheses with a read-only falsifier each, and run the checks.
2. Give each cluster one disposition: umbrella sub-PR, `HOLD` direct to the Base branch, ops step for the user, or error-monitoring-only action (resolve/ignore with the evidence). Environment tells a lot: personal-stage (named in the user's personal CLAUDE.md or memory) and the repo's non-prod Environments noise is usually test data or config, not a code fix.
3. Write the plan to `.claude/plans/leo-<topic>-<date>.md` and stop with AskUserQuestion to approve the umbrella and sub-PR split.
4. After the user's go: create the umbrella branch and draft PR into the Base branch, then one coder per sub-PR (branch off the umbrella, PR into the umbrella, `leo-backend-coder` / `leo-frontend-coder`), reviewers on each, squash the sub-PRs into the umbrella (they never reach the Base branch). STOP there: leave the umbrella ready with green checks and ask the user. Merging the umbrella into the Base branch, the back-port to the Integration branch (when the Orchestrator section sets one) and the Tracker updates happen only after the user explicitly says to ship it. Approving the plan or the split is NOT consent to merge into staging, and neither is an earlier `/goal` consent, which covers only that goal's own work.

Rules: read-only until the user approves; no customer data in plan files or PR bodies; every fix gets a red-first test or a stated reason it has none; never plan a `Fixes <ID>` footer for an issue that groups more than one root cause.
