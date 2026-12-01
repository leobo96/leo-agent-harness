# CI

Default `CI wait policy` is `advisory`; with `wait`, stop until CI is green before the next task.

**Advisory:** Never stop and ask before a push because UI tests have not run, and do not wait on CI unless the user asks. Do not fix reds outside the task: a failure already red on the base branch is reported, not fixed. When the user says to merge on green PR checks, UI tests are not part of the wait. Never move a `Tracker` issue to one of its `Human-only statuses`: that is human only, and you do not propose it. When asked, arm one background watch on the pushed SHA, read its results (`gh run view <id> --log-failed`), compare with the base branch's latest run, and follow `leo-fix-ci`: fix only the new failures: the shard subagents return diffs and the coordinator (the session running `leo-fix-ci`) is the only writer, handing code edits to the coder the routing table names.
