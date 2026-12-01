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
