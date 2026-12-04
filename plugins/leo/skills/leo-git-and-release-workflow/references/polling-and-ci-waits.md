# Polling and background jobs

- **Never poll with repeated no-op Bash calls.** Block on a single command: `gh run watch <id> --exit-status` for CI, a foreground run with a long timeout for tests.
- **Resolve CI runs by the pushed SHA**, never bare `gh run list` (stale runs): `gh run list --commit $(git rev-parse HEAD)`.
- **Use the CI wait** (default `CI wait policy` `advisory`; with `wait`, stop until CI is green instead). Run the watch in the background and start the next chunk meanwhile, without asking: when the next PR in the series is already specified, begin it in a separate worktree (never on the branch under CI). Otherwise pick ONE concrete task (an open review comment, a dirty worktree, a ticket) and start it. Idle watching wastes wall-clock.
- **Offer a compact while CI runs.** When the next task is proposed through `AskUserQuestion`, add the option "Compact context (type /compact now)" if the session is long. It is a reminder only: `/compact` is user-typed, and no tool or hook can run it. Selecting it, answer in one line and stop; start the next task only after the user's next message.
- **Check CI once at the end of multi-step work.** Per step run local gates and push; a step only CI can verify (workflow file, container tag) is the exception.
- **A saved test-run or CI preference binds every later run, plan and compaction:** re-read it before any CI dispatch, and fix a plan step that contradicts it. A one-off option choice ("try-and-verify rounds") or a "go" never extends to later waves.

