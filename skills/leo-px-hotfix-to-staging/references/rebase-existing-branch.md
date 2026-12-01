## 4. Rebasing an existing dev-based branch onto staging

If the work already exists on top of `dev`:

```bash
git -C <worktree> rebase --onto origin/staging origin/dev
git -C <worktree> log --oneline origin/staging..HEAD   # expect ONLY your commits
git push --force-with-lease origin fix/<slug>
gh pr edit <N> --base staging
gh pr view <N> --json baseRefName,commits -q '"\(.baseRefName) commits=\(.commits|length)"'
```

Re-verify after rebasing (step 3) and grep that your changes actually survived it. Force-push rule:
`leo-git-and-release-workflow` § Git safety.
