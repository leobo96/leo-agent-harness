# Secrets (Plannix values for `leo-sst-ops`)

The procedure is generic: `leo-sst-ops` → `references/fix-secret-issue.md` (two bugs: A the value is not set, B the secret is not bound). This file holds the Plannix commands, paths and traps.

## Reading the failure
- Event tags: trust `environment` and `aws.lambda.function_name` (for example `staging-main-api`), never the issue link's query filter.
- Error shapes: `Error: Secret "X" is not set` is thrown from `infra/config/secrets.ts` `getSecret`; `📊⚠️ …: X not bound — beacon is no-op` is a soft fail (`captureMessage` and `return null`), so nothing throws and the feature silently does nothing.

## Eager or lazy
```bash
rg -n "getSecret\(|getSecretLazy\(" apps/plannix-services/src/apps/_shared/di/DependencyRegistry.ts | rg -i "<secret>"
```
`getSecret` (eager) must be in that function's `bind:`; `getSecretLazy` reads SSM at runtime and needs no bind, so look at IAM and SSM permissions instead (`.docs/raw-sources/apps/plannix-services/.docs/LAZY_SECRETS.md`). A client's base id or URL from `infra/config/static-config.ts` is compiled in; from `env.ts` it needs its own stack entry.

## Review check when a diff adds a secret (before `leo-ship` step 3)
Runs when the diff adds a `SECRET_NAMES` entry, a `bind:` entry, or a `getSecret(`/`getSecretLazy(` call:
```bash
git -C <worktree> diff origin/<base>...HEAD -- infra apps packages | grep -nE '^\+.*(bind:|getSecret\(|getSecretLazy\(|"[A-Z0-9_]+",)'
```
- Lazy (no `bind:` entry): deploy-safe, only its call site fails when unset: `✅ secret X lazy (unset → only <route> fails)`.
- Bound: an unset value on any stage takes down every route of that function. Confirm it is set on each stage the merge deploys to (staging base → staging, plus prod on promotion) from the PR body's deploy notes or a green `Set Secret` run. Not confirmed → STOP: `❌ secret X bound but not confirmed set on <stages> → set it first`.

## Check the bind (bug B)
Grep the accessor form (nested secrets are bound as `airtable.marketing.secrets.apiToken`):
```bash
git show origin/staging:infra/stacks/frozen/api.ts | rg -n "<SECRET_NAME>|<accessor>"
git show origin/staging:infra/stacks/frozen/api.ts | rg -nE "^export function|new Function\(stack|functionName:"
```
`api.ts` holds main-api, internal-api and public-api: map each hit to its enclosing function with the second command. The secret must also be destructured from `use(SharedStack)` in that stack, or the bind will not compile.

## Check the value (bug A)
The local `aws` CLI usually cannot see prod: compare `aws sts get-caller-identity --query Account --output text` with the Sentry event's `invoked_function_arn` account; if they differ, a local `ParameterNotFound` proves nothing, so go to the workflow log. The SST app name is `backendv2`, and the path is `/sst/backendv2/<stage>/Secret/<NAME>/value`:
```bash
aws ssm describe-parameters --region eu-central-1 \
  --parameter-filters "Key=Name,Option=Contains,Values=<SECRET_NAME>" \
  --query 'Parameters[].Name' --output text
```

## Fix bug A: dispatch the workflow
`.github/workflows/set-secret.yml` resolves `source=github` through an explicit env map, so a name missing from the map fails the run's own guard even when the repo secret exists.
```bash
gh secret list | rg "<SECRET_NAME>"
rg -n "<SECRET_NAME>" .github/workflows/set-secret.yml
gh workflow run set-secret.yml --ref <branch-or-staging> -f stage=<stage> -f name=<SECRET_NAME> -f source=github
gh run watch <run-id> --exit-status
gh run view <run-id> --log | awk -F'\t' '$2=="Set secret"' | tail -20
```
A missing map line is added (one line) on a dispatchable ref. Never use `source=input` for a token (the value stays readable in run history). Proof is `STAGE: <stage>` plus `✔ Setting "<NAME>"`; `✔ Reloaded N functions` updates deployed functions but does not create a missing bind.

## Fix bug B: stack edit and deploy
One line in the function's `bind:` array plus the `use(SharedStack)` destructure; bind only what that function resolves. The pre-push hook runs the full-repo `pnpm check` on every push and has no bypass (`--no-verify` does not skip it): a fresh worktree needs `pnpm install` first, and pre-existing errors on the base block an unrelated push, so report that instead of routing around it. No test covers Lambda bind wiring: say so.
