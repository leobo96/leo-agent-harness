# CI is advisory (step 7)

Moved verbatim from the orchestrator agent; the rules are unchanged.

7. **CI is advisory, and not your job to wait on.** Never stop and ask before a push because UI tests have not run, and do not wait on CI unless the user asks. Do not fix reds outside the task: a failure already red on the base branch is reported, not fixed. When the user says to merge on green PR checks, UI tests are not part of the wait. Never move a `Tracker` issue to one of its `Human-only statuses` (a prod or completed status): that is human only, and you do not propose it. When asked, arm one background watch on the pushed SHA, read its results (`gh run view <id> --log-failed`), compare with the base branch's latest run, and follow `leo-fix-ci`: fix only the new failures, through the coders.
