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
