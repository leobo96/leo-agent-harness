---
description: Audit local branches and worktrees by MERGE STATUS (not [gone]) — delete what has landed, report what is merely stale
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

## 2. Classify every branch by merge status

Run the ladder in this order and stop at the first that proves landed. **Do not skip to
a later rung** — rung 1 is nearly free and settles most branches.

1. **Ancestor + not ahead** — landed, no PR lookup needed:
   ```bash
   git -C <repo> merge-base --is-ancestor <br> origin/<base>
   git -C <repo> rev-list --count origin/<base>..<br>
   ```
   Ancestor AND count 0 ⇒ **LANDED**.

2. **Squash-merged** — rung 1 never fires for these (the squash is a different commit).
   Get the PR's **real base** and merge commit; never assume the base branch:
   ```bash
   gh pr list --state all --head <br> --limit 3 \
     --json number,state,mergedAt,baseRefName,mergeCommit
   ```
   Then confirm the squash actually landed:
   ```bash
   git -C <repo> merge-base --is-ancestor <mergeCommit> origin/<baseRefName>
   ```
   Reachable ⇒ **LANDED**. Where hotfixes target a different long-lived branch than the
   one you compared against (Plannix: hotfixes target `staging`, so a branch reading
   "unmerged vs dev" is routinely merged into staging and back-ported), check the PR's
   own base before calling anything unmerged.

3. **Squash-merged into a FEATURE base** (a stacked PR — base is another feature branch,
   not a long-lived branch). The base itself may be unmerged, and the branch looks
   "behind" because the base advanced past it. Two proofs, either suffices:
   ```bash
   git -C <repo> diff --name-only <br> origin/<featureBase> | wc -l   # 0 ⇒ identical
   git -C <repo> log --oneline --no-decorate <br>..origin/<featureBase>
   ```
   0 files differ ⇒ **LANDED**. Otherwise find the branch's own squash commit in that
   log (its subject / `(#NNNN)` is the proof) ⇒ **LANDED**.

4. Nothing above fired ⇒ **NOT LANDED**. Sub-classify for the report:
   `PR OPEN` · `PR CLOSED-unmerged` · `no PR ever` · `merged PR but unproven`.

   A **merged PR whose base was a feature branch now deleted from origin** lands here,
   not in rung 3: with the base gone there is nothing to diff against, and if the merge
   commit is unreachable from every long-lived branch the work provably never reached a
   long-lived branch. Report it as `merged #NNNN → deleted base, unreachable`.

### 2b. Tag the NOT-LANDED set with staleness (report only)

Staleness never authorizes deletion — it only ranks the STALE report so the developer
can see what to act on first. For each NOT-LANDED branch:

```bash
git -C <repo> log -1 --format='%cr' <br>                    # age of last commit
git -C <repo> rev-list --count origin/<base>..<br>            # unique commits at risk
git -C <repo> branch -vv --list <br> | grep -c 'gone]'      # 1 = remote ref deleted
```

Flag `[gone] + NOT LANDED` loudly — that is exactly the combination `clean_gone` would
have force-deleted, and it is the highest-risk row in the report. Note `backup/*` and
`worktree-*` as likely-disposable *in the report only*; never infer consent from a
prefix.

**Oracles that DON'T work** — never delete on these:
- `git diff origin/<base>..<br>` size. The base's own newer commits appear as the
  branch's deletions, so a fully-merged branch can show "800 files changed". Magnitude
  carries no information about unlanded work.
- "Residual diff on files the branch touched." A residual equally means the base changed
  that file afterwards. It flags landed and unlanded branches identically.
- `git cherry` alone. Squash-tolerant per-commit but rebase-fooled — corroborate.
- `git branch --merged`. Never lists a squash-merged branch.

If two of your own signals contradict each other (e.g. "ancestor of the base" AND "differs
from the base"), that is a bug in the method — re-run before reporting a verdict.

## 3. Delete the LANDED set

Worktree first, branch second, per branch:

```bash
git -C <repo> -C <worktree> status --porcelain     # HOLD if non-empty (see guard rails)
pgrep -fl "<worktree-path>/"                       # kill any match BEFORE removing
git -C <repo> worktree remove <worktree-path>
git -C <repo> branch -D <br>
```

- **Kill dev servers running from the worktree before removing it.** A Storybook or
  a dev-server command started inside a worktree keeps running after the directory is gone,
  holding its port (6006/6007/6008, 3000) against a path that no longer exists — the
  Storybook MCP servers then connect and 500 on every call, every session, until the
  process is killed by hand. Match on the **full worktree path** with a trailing
  slash, never the bare directory name: a short name like `overlay` would also match
  `overlay-phase4`. Kill every PID that matches, re-run the `pgrep` to confirm none
  survive, then remove. This needs no extra consent — the processes belong to the
  worktree this run is already deleting.
- **Worktree directory name ≠ branch name.** Resolve the path from
  `worktree list --porcelain`; never construct it from the branch name.
- `-D` not `-d` — a squash-merged branch makes `-d` refuse even though it landed.
- Removing a worktree deletes its gitignored files (`node_modules`,
  `.env.local`) — reproducible, worth one line in the report, not a stop.
- Large `node_modules` trees make removal slow; give the loop a generous timeout and
  resume from where it stopped rather than restarting the batch.

**Shell trap:** zsh does NOT word-split an unquoted `$VAR` holding a space-separated
branch list — it becomes one giant refname and the loop silently deletes NOTHING while
reporting success. Iterate from a file (`while IFS= read -r br`) or a real array. If a
run reports 0 deletions, suspect this before believing the tree was already clean.

## 4. Back up anything NOT landed that gets deleted anyway

Only when the developer explicitly names an unlanded branch for deletion. Their word is
the consent — but its commits exist nowhere else, so capture them first:

```bash
git -C <repo> rev-parse <br>                                          # record the tip
git -C <repo> format-patch origin/<base>..<br> -o <scratchpad>/patches-<slug>
git -C <repo> -C <worktree> diff > <scratchpad>/<slug>-uncommitted.patch
```

Say where the patches went and that the **scratchpad is session-specific** — tell them
to copy anything they want to keep. `git branch -D` is reflog-recoverable ~90 days; a
removed worktree's uncommitted edits are not.

## Report

**Emit ONLY the checklist below — no prose, no preamble, no summary paragraph.** One
line per branch, `✅` deleted / `❌` held, cause inline, under ~80 chars.

Group under four headings, omitting any that's empty. STALE is sorted oldest-first.

```
LANDED — deleted
✅ fix/orphan-audit-maxbuffer          squashed #3293 → <base> (worktree + branch)
✅ leo/fix-ui-specs            ancestor of <base>, 0 ahead (worktree + branch)
✅ leo/wealth-holdings-single-form      squashed #3338 → wealth-add-overlay-sheets

STALE — outdated, NOT deleted
❌ backup/pre-rebase-2                 no PR ever · 7 commits · 3 months
❌ leo/electrodb-poc                   PR #3635 CLOSED-unmerged · 1 commit · 5 weeks
❌ chore/dependabot-ignore-aws-sdk     [gone] + unmerged · 1 commit · 2 weeks ⚠
❌ leo/module-graph-analysis           no PR ever · 2 commits · 6 weeks

HELD — needs a decision
❌ leo/wealth-ownership-field          PR #3356 OPEN, 8 uncommitted files
❌ chore/web-card-shells-chunk-a1      landed, but worktree has 5 uncommitted edits
❌ leo/holdings-delete-naming          merged #3742 → deleted base, unreachable

SKIPPED
✅ <base> / <integration> / <release>  long-lived
```

Rules:
- Every `❌` names its cause on the same line. Held and stale are normal outcomes.
- A LANDED line states WHICH proof fired (`squashed #NNNN → <base>`, `ancestor of <base>,
  0 ahead`, `content-identical to <featureBase>`) — never a bare "merged".
- Dev servers killed during removal are appended to that branch's LANDED line in
  parentheses — `(worktree + branch, killed storybook :6006)`. No servers running →
  nothing appended.
- **STALE** = not landed, nothing blocking, just old. Each line carries
  `<cause> · <N> commits · <age>`. Mark `[gone] + unmerged` with a trailing `⚠` — that
  is the row `clean_gone` would have destroyed.
- **HELD** = something actively blocks a decision: an open PR, a dirty worktree, or a
  merged-but-unproven base. These need an answer, not just aging out.
- End with one line: `N deleted · M stale · K held` (plus `· <scratchpad path>` when
  patches were saved).
- The ONLY text allowed outside the checklist is a guard-rail stop, as a single
  `❌ <reason>` line.
- After the checklist, ONE question — offer to act on HELD if non-empty, otherwise on
  the oldest STALE rows. Never delete a stale or held branch in the run that surfaced
  it; deleting an unlanded branch requires the developer naming it, then §4's backup.
