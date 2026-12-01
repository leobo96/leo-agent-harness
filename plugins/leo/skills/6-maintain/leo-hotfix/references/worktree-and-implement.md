## 2. Worktree per PR, branched from the base branch

Worktree from the start, absolute paths, the repo's `Package manager` with its directory flag.

- `git worktree add .claude/worktrees/<slug> -b fix/<slug> origin/<base>`
- Copy the gitignored env files the repo needs; they are not in new worktrees.
- Install with the repo's `Install command` inside the worktree.

One worktree per PR when shipping several fixes, so each is independently reviewable and revertable.

## 3. Implement and verify on the base branch

`<base>` has a different package set and older code than `<integ>`, so re-run everything; earlier `<integ>`-based green results do not carry over.

- Run the repo's `Typecheck command` forced (no stale cache), scope per `Typecheck policy`, and the `Related-test command` for the changed paths. Propose the e2e specs that cover the change (a run needs the user's consent, `leo-testing` → `references/e2e-runs.md`); do not cite e2e as a gap without proposing the run.
- Confirm the Playwright worker count with the user before any local run (see `leo-testing`, E2E runs).
- Prefer a falsification pass on each behavioral fix: revert the fix, confirm the new test goes red, restore it. A green suite alone does not prove the test detects the bug.
