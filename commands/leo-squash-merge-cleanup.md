---
description: Alias for the `leo-ship` skill — squash-merge a feature PR, clean up branch + worktree, back-port staging→dev
---

Alias. Invoke the `leo-ship` skill and follow it exactly, passing `$ARGUMENTS` through as
the PR number (empty = infer from the current branch).

`leo-ship` owns the whole procedure: worktree sweep, root `pnpm check`, opening the draft
PR when none exists, `gh pr checks --watch`, the squash-merge, branch + worktree
cleanup, and the `staging`→`dev` back-port. Don't restate or re-derive those steps
here — this file holds no rules of its own, so the two can never drift.

Invoking this command carries the same consent as invoking `leo-ship` directly: the
merge, the commit + push + draft PR when there is none, `gh pr ready` on a draft, and
the back-port.
