# 6. Clean up branch + worktree

Moved out of `SKILL.md` unchanged to keep the always-read body short.

```bash
git -C <primary repo path> fetch origin --prune
git -C <primary repo path> worktree list
```

For the merged branch only — never delete a worktree that isn't its:

- **Worktree first, branch second** — a branch checked out in a worktree can't be
  deleted. Re-check the worktree is clean (`git -C <worktree> status --porcelain`) →
  non-empty STOPS the run; don't discard work.
- **Don't use `log origin/<base>..HEAD` as the landed-oracle.** A squash-merge leaves
  every original commit unreachable from the base, so that list is non-empty on a
  perfectly clean run — stopping on it would halt every correct merge. Verify by
  CONTENT instead, and expect base-side work the branch never had:
  ```bash
  git -C <primary repo path> diff --stat <branch-tip> origin/<base> -- <paths the branch touched>
  ```
  Empty → fully landed, proceed. Non-empty → confirm each file is incoming base work
  (`git log <branch-tip>..origin/<base> -- <file>`) before deleting anything.
- **Kill dev servers running from that worktree BEFORE removing it.** A Storybook or
  `pnpm <integ>` started inside keeps running after the directory is gone, holding its
  port (6006/6007/6008, 3000) against a path that no longer exists — the Storybook
  MCP servers then 500 on every call, every session, until killed by hand.
  ```bash
  pgrep -fl "/.claude/worktrees/<worktree-dir-name>/"
  ```
  Match the full path, not the bare directory name. Kill every matching PID, re-run
  `pgrep` to confirm none survive. This needs no extra consent — they belong to the
  worktree being deleted.
- `git -C <primary repo path> worktree remove <path>` — worktrees hold
  large `node_modules`; if it hangs, remove in the background
  (`rm -rf <path> >/<integ>/null 2>&1 &`) and verify with `test -d`.
- `git -C <primary repo path> branch -D <headRefName>` (safe: the
  squash means `-d` would refuse even though it landed).
- Remote: if `git ls-remote --heads origin <headRefName>` still shows it,
  `git push origin --delete <headRefName>`.
