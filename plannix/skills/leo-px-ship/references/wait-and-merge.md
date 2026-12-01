# 5. Wait for checks, then merge

```bash
gh pr checks $ARGUMENTS --watch
```

`--watch` blocks until every check reaches a terminal state, instead of reading a
still-`pending`/`skipping` snapshot as done. Freshly-triggered checks (marked ready
in step 4, or pushed in step 2) need a moment to register — an immediate `skipping`
is a not-started state, not a real skip.

After `--watch` returns, re-fetch for the PR's current head SHA before deciding —
never trust a cached or earlier run:

```bash
gh pr checks $ARGUMENTS
gh run list --commit "$(gh pr view $ARGUMENTS --json headRefOid --jq .headRefOid)"
```

- **All required checks pass** → merge:
  ```bash
  gh pr merge $ARGUMENTS --squash --delete-branch
  ```
  Checks line: `✅ checks 12/12`.
- **A check fails or stays red** → STOP, do not merge. Report
  `❌ checks 11/12 (<failing check>) → not merged, fix or confirm override` and end
  the run — steps 6-7 do not execute.
- **The developer explicitly said to merge despite red checks this turn** → that
  overrides the stop; merge and keep the checks line `❌` so the override is on the
  record. Invoking this skill alone is NOT that override.

Then confirm the merge landed:

```bash
gh pr view <n> --json state,mergedAt,mergeCommit
```

`--delete-branch` often reports a **local** sync failure (`cannot delete branch … used
by worktree`, or `'<base>' is already used by worktree at …` when another worktree has
the base checked out) while the merge itself succeeded — treat that as noise, verify
`state` is `MERGED`, don't re-merge. It aborts the rest of `--delete-branch`, so step 6
still has to delete BOTH the local and the remote branch by hand; don't read the flag
as having done it.
