# Vercel steps for a satellite app

Commands assume the CLI is signed in and the team is the repo's team. `vercel api` calls the REST API with the CLI's token. Link a throwaway folder per project (`vercel link --yes --project <name> --scope <team>`) so env commands target it; keep those folders outside the repo.

## Project settings (PATCH `/v9/projects/<name>`)

| Setting | Field | Note |
| -- | -- | -- |
| Region | `serverlessFunctionRegion` | Default is `iad1`; use the backend's region (EU example: `fra1`). Applies to **new** deployments only: redeploy |
| Build rule | `commandForIgnoringBuildStep` | Exit 1 builds, exit 0 skips: `case "$VERCEL_GIT_COMMIT_REF" in staging\|dev\|master) exit 1;; *) exit 0;; esac` |
| Skip unaffected | `enableAffectedProjectsDeployments` | `false` keeps stage deployments on the same commit when a commit does not touch the app |
| Login wall | `ssoProtection` | `{"deploymentType":"all_except_custom_domains"}` locks previews behind the hosting login; `null` turns it off |

Send the body with `--input file.json`.

## Git link

`POST /v9/projects/<name>/link` with `{"type":"github","repo":"<org>/<repo>"}`. The production branch is the repo default branch.

## Addresses

- Production alias: `<project>.vercel.app`, on the production deployment.
- Stable branch alias: `<project>-git-<branch>-<team>.vercel.app`, follows the latest deployment of that branch while the branch name stays.
- It answers 404 until a deployment of that branch exists.

## Env per stage

- Add: `printf '%s' "<value>" | vercel env add NAME preview <branch> --yes` (production: `vercel env add NAME production --yes`).
- Change an existing one: `vercel env update NAME preview <branch> --yes`. `vercel env rm` is stopped as destructive by the CLI; do not work around it.
- A `NEXT_PUBLIC_*` name that looks like a credential (KEY, DSN) is refused until you choose: for a client-side key that is meant to be public, add `--type config --environment <env>`.
- Copy values between projects through `vercel env pull <file> --environment production` into a scratch folder, add them with a script that never prints values, then delete the file.

## Deploy and redeploy

- New deployment from git: `POST /v13/deployments?forceNew=1` with `{"name","project","gitSource":{"type":"github","ref":"<branch>","repoId":<id>}}`; add `"target":"production"` for production, omit `target` for a preview (`"preview"` is rejected).
- Redeploy an existing one: `vercel redeploy <deployment-url> --no-wait`. Use the deployment at the branch head.
- Cancel: `PATCH /v12/deployments/<id>/cancel`.

## Reading what runs

- `vercel logs` returned no runtime logs for these deployments. Read them in the dashboard: project, Logs, open a row, Compute tab: peak memory, region, cold start, duration.
- A canceled deployment states why: the ignore rule, or "commit did not affect this project".
