---
name: leo-ci-wait
description: Use when CI is running for the current HEAD and it should be watched in the background while one proposed task is done meanwhile.
disable-model-invocation: true
---

1. `pwd` and `git rev-parse HEAD` — use absolute paths from here on.
2. Resolve the run by SHA, never bare `gh run list`: `gh run list --commit <sha> --json databaseId,name,status`. If empty, say CI has not started (when the Orchestrator section's `CI skips drafts` is yes, drafts skip the PR gate; mark the PR ready if CI is needed) and stop.
3. For each run, start `gh run watch <databaseId> --exit-status` in the background (`run_in_background`). Never poll with repeated no-op calls; you are notified on exit.
4. Propose ONE concrete task for the wait, one line with a time estimate: next PR in the series, an open review comment, a dirty worktree, or a tracker issue. Start it only on the user's yes, never on the branch under CI.
5. On completion, report per run: pass/fail and the first failing job from the log (grep `error TS`, `Failed:`, `ELIFECYCLE`).
