# 2. No open PR yet? Commit + open one first

Only when `$ARGUMENTS` is empty AND the current branch has no open PR. If a PR number
was passed, skip to step 3 — never open a second PR for it.

The feature-PR guard rail applies here first: if the current branch IS `<integ>`,
`<base>`, or `<release>`, STOP with `❌ on <branch> — commit feature work on its own
branch`. Never commit to a long-lived branch to manufacture a PR.

```bash
git -C <primary repo path> status --porcelain
gh pr list --head "$(git -C <primary repo path> branch --show-current)" --state open --json number
```

- **Dirty tree** → stage explicit paths (`leo-git-and-release-workflow` § Git safety) and
  commit. Untracked files belonging to the change get staged too — they are the
  easiest work to lose in step 6. After committing, eyeball `git show --stat HEAD`.
- **Clean tree, unpushed commits** → push as-is.
- **Clean tree, nothing to push, no PR** → STOP: `❌ nothing to merge (no PR, no commits)`.

Base `<base>` unless the developer said otherwise:

```bash
git -C <primary repo path> push -u origin <branch>
gh pr create --draft --base <base> --title "..." --body "..."
```

Body states root cause, the fix, and verification actually run. Reference the issue
key (for example `Fixes <KEY>-123`) when the work closes a tracked issue. Add
`✅ opened #<n> "title" → <base> (draft)` to the report and continue.

It is NOT consent to invent scope: commit only what is already changed.

- **After opening a PR with non-trivial changes, run read-only reviewer subagents and apply their fixes before shipping;** never end a turn asking whether to review (trivial docs-only PRs skip).
