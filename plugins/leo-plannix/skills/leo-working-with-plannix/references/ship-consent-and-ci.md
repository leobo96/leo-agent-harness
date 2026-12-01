# Consent, base and CI timing

- **PR base is `staging`** (the repo default is `dev`); open PRs against `staging`, and `master` only through promotion PRs.
- **A merge into `staging` needs an explicit "ship" or "merge" for that PR in the current task (invoking `leo-ship` for that PR is one).** Plan or split approval, a command's own steps and an earlier `/goal` consent are scoped to the work they were given for. After sub-PRs land in an umbrella, stop with the umbrella ready and ask; sub-PRs into an umbrella are fine once the plan is approved, the umbrella into `staging` is not.
- **CI-related PRs** (workflows, test speed, flaky tests, unit or e2e config): skip the step 8c project question and attach the Linear issue to the project "Test, CI and Dev-ex" (P-DEV-137, team DEV), not the `Housekeeping project`. Find it by searching "meno" or "rilascia"; do not filter by started.
- **Before saying "still pending", compare the job's start time with its usual duration** (`gh run view <id> --json jobs`, `startedAt` against now):

| Job | Usual | Stuck after |
| -- | -- | -- |
| Detect changes, Scope | 5-50 s | 3 min |
| Plan, Static | 1-2.5 min | 8 min |
| Types | 1.5 min | 6 min |
| Bundle | 1-1.6 min | 5 min |
| Units | 2-5 min | 12 min |
| Deploy BE Common | about 3 min | 10 min |
| Deploy Backend (staging) | about 5.5 min | 15 min |
| Wait for backend deploy | about 6.5 min | 15 min |
| Wait for deployment (Vercel) | about 1 min | 5 min |

A rerun of a running workflow is refused: `gh run cancel <id>`, wait until the status is `completed`, then `gh run rerun <id>`.
