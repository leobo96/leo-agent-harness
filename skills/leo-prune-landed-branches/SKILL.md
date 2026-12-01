---
name: leo-prune-landed-branches
description: Use when auditing local branches and worktrees for cleanup: judges by MERGE STATUS (not [gone]), deletes what has landed and reports what is merely stale
disable-model-invocation: true
---

Find and delete local branches + worktrees whose work has already landed, and flag the
ones that are merely outdated. `$ARGUMENTS` = nothing (audit everything), or a
branch/worktree name to check just that one.

**This command fully replaces `/commit-commands:clean_gone`** — it covers both the gone
class and the outdated class. Don't run the two together.

`clean_gone` is unsound twice over:

1. It greps `git branch -vv` for `[gone]`, which flags only branches whose **tracked
   upstream ref disappeared** — GitHub's merge-and-delete leaves no local tracking ref
   on branches pushed without `-u`, so the entire merged-and-deleted class is invisible
   to it. A real sweep found `[gone]` matched 0 of 56 landed branches.
2. `[gone]` is a statement about a *remote ref*, never about whether the work landed. A
   branch whose remote was deleted **before** merging is `[gone]` and unmerged — and
   `clean_gone` force-deletes it. Deleting on that marker alone is a coin flip.

(Its published step 3 also greps `git branch -v`, which never prints `[gone]` at all —
only `-vv` does — so run verbatim it silently deletes nothing and reports success.)

Invoking this command is the consent to delete branches and worktrees the audit proves
are landed. It is NOT consent to delete anything unproven — every unlanded, closed-
unmerged, or no-PR branch is reported under STALE and left alone. **Staleness is never
a delete trigger**: age, "no PR ever", and a CLOSED-unmerged PR all describe work that
may exist nowhere else. Only a positive landed proof authorizes deletion.

## Guard rails

- Absolute paths everywhere (`git -C <repo>`, where `<repo>` is the primary checkout root from `git worktree list`). Bash cwd
  reverts between calls — never trust an earlier `cd`.
- **Never delete the long-lived branches** (the Orchestrator section's `Base branch`, `Integration branch` and `Release branch`, where set) — skip them without comment.
- **Never delete a branch checked out in a worktree** — worktree first, branch second.
- **Dirty worktree → HOLD**, always. Report it; never `--force` past uncommitted work
  on the audit's own initiative. Exception: deletions of tracked files that are all
  present in HEAD (`git status --porcelain | grep -v '^ D'` is empty) are recoverable
  committed content — say so and proceed.
- Never force-push. Staging and stash rules: `leo-git-and-release-workflow` § Git safety.

## 1. Inventory

```bash
git -C <repo> fetch --prune
git -C <repo> worktree prune -v
git -C <repo> worktree list --porcelain
git -C <repo> for-each-ref --format='%(refname:short)' refs/heads
```

`worktree prune` clears registrations whose directory vanished (free, no branch risk).
Record which branches are held by a worktree — they need the worktree removed first.

## Steps in references
Read the reference for the step you are on before you run it; never run a moved step from memory.

- Step 2 and 2b: classify every branch (the proof ladder, and the oracles that do not work): `references/classify.md`
- Steps 3 and 4: delete the LANDED set, back up anything unlanded that is deleted anyway: `references/delete-and-backup.md`
- Report: the only output format allowed: `references/report.md`
