## 2. Worktree per PR, branched from the base branch

Worktree from the start, absolute paths, the repo's `Package manager` with its directory flag.

- `git worktree add .claude/worktrees/<slug> -b fix/<slug> origin/<base>`
- Copy the gitignored env files the repo needs; they are not in new worktrees.
- Install with the repo's `Install command` inside the worktree.

One worktree per PR when shipping several fixes, so each is independently reviewable and revertable.

## 3. Implement and verify on the base branch

`<base>` has a different package set and older code than `<integ>`, so re-run everything; earlier `<integ>`-based green results do not carry over.

- Run the repo's `Typecheck command` forced (no stale cache) (root run per `Typecheck policy`; with `pre-push hook`, filtered to the touched packages) and the `Related-test command` for the changed paths. Run the e2e specs that cover the change; do not cite e2e as a gap.
- Confirm the Playwright worker count with the user before any local run (see `leo-testing`, E2E runs).
- Prefer a falsification pass on each behavioral fix: revert the fix, confirm the new test goes red, restore it. A green suite alone does not prove the test detects the bug.
