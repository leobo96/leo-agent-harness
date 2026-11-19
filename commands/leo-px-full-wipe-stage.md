---
description: Full account wipe of a personal SST stage — all CFN stacks AND every non-stack-tracked resource
---

Wipe stage `$ARGUMENTS` (default: `leonardo`) down to zero resources. "Full sweep" means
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
  run from `apps/plannix-services`).
- Re-run `aws cloudformation list-stacks --stack-status-filter CREATE_COMPLETE UPDATE_COMPLETE
  UPDATE_ROLLBACK_COMPLETE ROLLBACK_COMPLETE REVIEW_IN_PROGRESS` filtered by stage name —
  delete any stack `sst remove` didn't reach (dropped from current code, cross-stack export
  deadlocks) directly via `aws cloudformation delete-stack` after confirming zero imports on
  its exports (`aws cloudformation list-imports --export-name ...`).

## 2. Non-stack resource sweep (the part a stack-only sweep misses)

For each resource type, list filtered by stage name, then delete every match:

- **SQS queues**: `aws sqs list-queues --queue-name-prefix <stage>` → `delete-queue` each.
- **EventBridge buses**: `aws events list-event-buses` filtered by name → for each bus,
  `list-rules` → `remove-targets` + `delete-rule` for every rule → `delete-event-bus`.
- **Lambda functions**: `aws lambda list-functions --query "Functions[?contains(FunctionName,
  '<stage>')].FunctionName"` → `delete-function` each.
- **IAM roles**: `aws iam list-roles` filtered by name → for each role: detach + delete every
  attached managed policy (delete the policy too if it's a customer-managed one under
  `arn:aws:iam::*:policy/*`), delete every inline role policy (`list-role-policies` →
  `delete-role-policy`), remove from any instance profile, then `delete-role`. Run this as one
  bash loop calling a small per-role helper — the per-role API round trips make it slow (10+
  min for 100+ roles); if a batch times out, re-list and resume, don't restart from scratch.
- **S3 buckets**: filtered by name → `aws s3 rm s3://<bucket> --recursive` → `aws s3api
  delete-bucket`.
- **DynamoDB tables**: `aws dynamodb list-tables` filtered by name → check
  `DeletionProtectionEnabled` is `false` (disable first if not) → `delete-table` each.
- **CloudWatch alarms**: `aws cloudwatch describe-alarms --query "MetricAlarms[?contains(AlarmName,
  '<stage>')].AlarmName"` → `delete-alarms` (batch, up to 100 names per call). Easy to miss —
  alarms attached to a queue/table survive independently after the resource and its owning
  stack are both gone, and will collide on the next deploy's `NAME_CONFLICT_VALIDATION`.
- **SNS topics**: `aws sns list-topics --query "Topics[?contains(TopicArn,'<stage>')].TopicArn"` →
  `delete-topic` each. Same orphan pattern as alarms — often an alarm's notification target.
- **Lambda event source mappings**: `aws lambda list-event-source-mappings --query
  "EventSourceMappings[?contains(FunctionArn,'<stage>')].UUID"` → `delete-event-source-mapping`
  each. A mapping is a THIRD independent resource from both the queue/stream and the function —
  deleting either side leaves the mapping dangling, and a fresh mapping to the same source
  collides with the surviving one on redeploy.
- Before assuming the resource-type list above is exhaustive for the stacks you're wiping,
  check what a stack actually declares: `python3 -c "import json; t=json.load(open('.sst/dist/
  <stage>-<app>-<StackName>.template.json')); print(sorted(set(r['Type'] for r in
  t['Resources'].values())))"` — cross-reference against this list before retrying a deploy
  that keeps failing with `NAME_CONFLICT_VALIDATION`/`AlreadyExists` from the same stack.

## 3. Verify zero, not just "no errors"

Re-run every list command above after the sweep and confirm each returns empty/zero. A
transient CLI error (rate limit, empty-response JSON parse failure, clock-skew signature
error) is not the same as a real failure — re-check directly rather than trusting a
non-zero exit code from a wrapping script.

## 4. Retain policy sanity check

If the goal is a clean baseline for redeploy, verify `sst.config.ts`'s
`app.setDefaultRemovalPolicy(...)` call actually applies `"retain"` for this stage — check
for a SECOND call later in the file that might silently override the first (a known trap
seen in Leo's leonardo stage before).

## 5. Diagnosing a `NAME_CONFLICT_VALIDATION`/"AlreadyExists" failure

When a redeploy fails with `Validation failed with N error(s)` and no further detail,
`aws cloudformation describe-stack-events` will NOT show the reason (this is the
`AWS::EarlyValidation::ResourceExistenceCheck` hook — it fails before `CREATE_IN_PROGRESS`,
so the per-resource events never populate there). Instead use:

```
aws cloudformation describe-events --region <region> --stack-name <stack> --output json \
  --query "OperationEvents[?EventType=='VALIDATION_ERROR']"
```

This surfaces `ValidationStatusReason` with the exact conflicting resource type + identifier
(e.g. `"Resource of type 'AWS::Lambda::Function' with identifier 'x' already exists"`) —
delete that specific resource, then follow step 6 below rather than retrying immediately.

## 6. Before every deploy retry: `sst remove` first, don't whack-a-mole orphans

A failed/rolled-back deploy attempt can itself leave fresh orphans (a resource created
before the stack rolled back, now un-tracked). Don't just delete the one orphan named in
the latest error and immediately retry `sst deploy` — run `sst remove --stage=<stage>`
(or delete the specific dead/`ROLLBACK_COMPLETE` stacks) first, re-verify zero orphans
across all resource types (step 2's list commands), THEN retry. Reactive one-off deletion
tends to surface a new orphan class on each subsequent retry instead of converging.
