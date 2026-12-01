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
