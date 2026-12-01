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
