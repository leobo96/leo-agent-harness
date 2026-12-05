---
name: leo-sst-ops
description: Use when a change removes a CloudFormation export (two-wave plan), when an error-monitoring issue is a missing or unbound secret, or when fully wiping a personal or throwaway SST stage to zero resources. SST and CDK repos; wipe is irreversible.
disable-model-invocation: true
---

# Sst ops

## Modes
- **Remove a CloudFormation export:** When a change removes a cross-stack reference: read `references/remove-cfn-export.md`.
- **Fix a missing or unbound secret:** When an error-monitoring issue is a missing or unbound secret: read `references/fix-secret-issue.md`.
- **Fully wipe a stage:** When fully wiping a personal or throwaway SST stage (irreversible): read `references/full-wipe-stage.md`.
- **Failures and retries:** When a deploy fails with NAME_CONFLICT or AlreadyExists, or before a retry: read `references/failures-and-retries.md`.
- **Non-stack resource sweep:** When a stack-only sweep may miss resources: read `references/non-stack-sweep.md`.
