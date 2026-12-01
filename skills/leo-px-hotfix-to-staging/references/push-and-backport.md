## 5. Push + open the draft PR

Invoking this command **is** the consent to push the branch and open the draft PR — don't ask
first. Verification (step 3) still gates it: run the checks, then push and open regardless of
colour, and let the PR body carry a red result honestly rather than withholding the PR.

```bash
git -C <worktree> push -u origin fix/<slug>
gh pr create --draft --base staging --head fix/<slug> --title "..." --body "..."
```

Body must state: root cause (with measurements, not prose), the fix, verification actually run,
and explicit trade-offs/notes for review. Never assert a limitation you haven't re-verified this
session — a stale memory is a hypothesis, not a citable fact.

Report the PR url/number on its own line when done. Opening it is where this command ENDS —
marking it ready, waiting on checks, and merging are a separate, explicit step the developer must request.

## 6. After merge — back-port to dev

A staging-direct fix is **absent from dev** and will be clobbered by the next promotion. Carry it
back with a no-squash merge (long-lived branches never squash):

```bash
git fetch origin && git switch dev && git pull
git merge --no-ff origin/staging -m "chore: back-port staging hotfixes into dev"
```

Back-port to `dev` per `leo-git-and-release-workflow`. Flag it in the PR so it isn't forgotten.
