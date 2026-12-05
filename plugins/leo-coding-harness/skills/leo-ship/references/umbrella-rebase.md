# Step 6b: rebase the umbrella's other sub-PRs

Stacked sub-PRs still carry the merged sub-PR's commits under their old SHAs, so their diffs
repeat the merged change and the next squash can conflict. Replay only their own commits.

```bash
gh pr list --base <umbrella> --state open --json number,headRefName,headRefOid
```

Rebase the stack as a **chain**, lowest first (the PR whose tip is an ancestor of the others).
Rebasing each one independently onto the umbrella breaks the SHA ancestry between them, so
the next ship's step 1 would read every remaining sub-PR as a sibling and skip it.

- Lowest stacked PR: `onto = origin/<umbrella>`, `cut = MERGED_TIP`.
- Each next PR: when the previous PR's OLD tip is its ancestor → `onto = <previous NEW tip>`,
  `cut = <previous OLD tip>`. When it isn't (it forked from `MERGED_TIP` separately) →
  `onto = origin/<umbrella>`, `cut = MERGED_TIP`.
- A conflict or failed push stops the chain above it. The PRs below are already pushed and are fine.

For each, with that `onto`/`cut`:

1. **Stacked?** `git merge-base --is-ancestor <MERGED_TIP> <headRefOid>` fails → a sibling
   forked from the umbrella; leave it alone, no line. Ancestry broken by an earlier
   independent rebase → find the cut by tree instead: the ancestor `<headRefOid>~k` whose
   `^{tree}` equals `MERGED_TIP^{tree}` (equal trees = same code); none → `❌ #<n> no cut found`.
2. **Where:** the branch's own worktree if one has it checked out — must be clean and at
   `headRefOid`, else `❌ #<n> not rebased (<dirty|local diverges>)` and move on. Otherwise
   a temp detached worktree: `git worktree add --detach <scratchpad>/rebase-<n> <headRefOid>`
   (no install: nothing is built, and the push below skips the hook that would need it).
3. **Rebase:** `git -C <wt> rebase --onto <onto> <cut>`. Conflict →
   `git -C <wt> rebase --abort`, `❌ #<n> rebase conflict (<files>) → resolve manually`, stop the chain.
4. **Patches unchanged:** `git -C <wt> range-diff <cut>..<headRefOid> <onto>..HEAD`
   — every row `=` expected. Rows with `!` (context shifted by other umbrella work) are fine
   after a clean rebase; count them in the report line.
5. **Push:** `git -C <wt> push --no-verify --force-with-lease=<headRefName>:<headRefOid> origin HEAD:<headRefName>`.
   `--no-verify` because the pre-push typecheck hook needs dependencies this worktree does not have; step 4's `range-diff` is the check, and the umbrella runs the full checks on landing. This covers only these detached worktrees. The explicit SHA fails the lease if anyone pushed since `gh pr list` read it — report, never retry with a bare force.
6. **Tidy:** remove a temp worktree (`git worktree remove <path>`). A local branch without a
   worktree that still points at `headRefOid` → `git branch -f <headRefName> origin/<headRefName>`;
   pointing elsewhere → leave it, `⚠️ local <branch> has its own commits — not moved`.

Report: `✅ rebased N stacked sub-PRs onto umbrella (#a #b #c; M patches context-shifted)`.

