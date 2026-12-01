---
name: leo-cfn-export-removal
description: Use when a change removes a cross-stack reference (a CloudFormation export) and needs the two-wave plan, pins and offline export gate. For SST or CDK repos; needs the repo's `Infra build command` and `Cloud region` keys.
argument-hint: <stage> [branch]
disable-model-invocation: true
---

Stage = `$ARGUMENTS`. Keys come from the repo's `## Orchestrator` section (`references/repo-concepts.md` in `leo-git-and-release-workflow`): `Infra build command` (for example `sst build --stage <stage>`), `Cloud region`, `Cloud account check`; a missing key means ask once.

Report each gate PASS/FAIL with the command and output; stop at the first FAIL.

1. **Does the change strand an export?** Pre-change synth: count `Fn::ImportValue` across the synthesized templates (`.sst/dist/*.template.json` for SST); print the producer template's `Outputs` keys. `Outputs: ['SSTMetadata']` only = exports nothing, done.
2. **Wave plan.** Wave 1 = remove consumer references AND pin each orphaned export in the producer with `stack.exportValue(...)`. Wave 2 = drop pins. Never both in one deploy. Pin only `before - after`; `after - before` must be empty.
3. **Per-stage state.** Confirm wave 1 is DEPLOYED (not merged) on every long-lived environment before wave 2 merges. Confirm account and region first: the `Cloud account check` and `Cloud region`.
4. **Offline gate.** the `Infra build command` for `<stage>`; union synthesized `Export.Name`; diff against `aws cloudformation list-exports`; for each live-but-unsynthesized export run `list-imports --export-name`. Any importer = guaranteed rollback, pin it.
5. **Rehearsal validity.** Stage created after the refactor branch makes a green deploy vacuous: check the stack's first event timestamp; if newer, deploy the pre-change base first.
6. **Keep physical-name moves in their own PR.**

Deadlock found (`UPDATE_ROLLBACK_COMPLETE` + `DEPENDENCY_FAILED`)? Follow the playbook's recovery section; do not use `--resources-to-skip`.
