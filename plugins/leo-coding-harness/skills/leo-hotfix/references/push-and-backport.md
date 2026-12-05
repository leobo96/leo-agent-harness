## 5. Push and open the draft PR

Invoking the skill is the consent to push the branch and open the draft PR. Verification (step 3) still gates it: run the checks, then push and open regardless of colour, and let the PR body carry a red result honestly.

- `git -C <worktree> push -u origin fix/<slug>`
- `gh pr create --draft --base <base> --head fix/<slug> --title "..." --body "..."`

The body states the root cause (with measurements), the fix, the verification actually run, and the trade-offs. Never assert a limitation you have not re-verified this session. Report the PR URL on its own line; opening it is where the skill ends. Marking it ready, waiting on checks and merging are separate steps the developer must request.

## 6. After merge: back-port

A fix on `<base>` is absent from `<integ>` and is clobbered by the next promotion. Run `leo-backport-base`, and flag it in the PR so it is not forgotten.
