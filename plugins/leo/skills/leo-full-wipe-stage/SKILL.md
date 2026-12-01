---
name: leo-full-wipe-stage
description: Use when fully wiping a personal or throwaway SST stage down to zero resources: all CFN stacks AND every non-stack-tracked resource (retained tables, buckets, orphans). Confirms scope first; irreversible.
disable-model-invocation: true
---

Wipe stage `$ARGUMENTS` down to zero resources (no default: always name the stage). Keys come from the repo's `## Orchestrator` section (`references/repo-concepts.md` in `leo-git-and-release-workflow`): `Infra directory` (where SST commands run), `Cloud region`, `Cloud account check`. Never wipe a shared or production stage. "Full sweep" means
every stack AND every resource left behind by a `retain` removal policy or orphaned from
a stack — not just what `sst remove` tears down.

## 0. Confirm scope with the user first

This is irreversible and deletes real data (DynamoDB tables, S3 bucket contents). Before
touching anything:
- Confirm the target stage name.
- Confirm full wipe (including table/bucket data) vs. partial (compute/IAM/messaging only,
  keep data-bearing resources) via AskUserQuestion — do not assume.

## 1. Stack-level teardown

- `sst remove --stage=<stage>` from the correct package dir (verify `pwd` — SST commands
  run from the repo's `Infra directory`).
- Re-run `aws cloudformation list-stacks --stack-status-filter CREATE_COMPLETE UPDATE_COMPLETE
  UPDATE_ROLLBACK_COMPLETE ROLLBACK_COMPLETE REVIEW_IN_PROGRESS` filtered by stage name —
  delete any stack `sst remove` didn't reach (dropped from current code, cross-stack export
  deadlocks) directly via `aws cloudformation delete-stack` after confirming zero imports on
  its exports (`aws cloudformation list-imports --export-name ...`).

## Steps in references
Read the reference for the step you are on before you run it; never run a moved step from memory.

- Step 2: the non-stack resource sweep (what a stack-only sweep misses): `references/non-stack-sweep.md`
- Steps 4 to 6: retain-policy check, NAME_CONFLICT / AlreadyExists failures, `sst remove` before every deploy retry: `references/failures-and-retries.md`

## 3. Verify zero, not just "no errors"

Re-run every list command above after the sweep and confirm each returns empty/zero. A
transient CLI error (rate limit, empty-response JSON parse failure, clock-skew signature
error) is not the same as a real failure — re-check directly rather than trusting a
non-zero exit code from a wrapping script.
