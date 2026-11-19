---
description: (plannix) Diagnose and fix a Sentry issue caused by a missing/unbound SST secret — separates "value not set" from "not bound to the function", then ships both halves.
---

# Fix a secret-related issue

`$ARGUMENTS` = a Sentry issue URL/short-id, or a secret name + stage.

A secret failure is almost always **two independent bugs wearing one error message**.
Diagnose both before writing any fix — shipping one alone leaves the error identical
and looks like the fix didn't work.

| Bug | Symptom | Fix |
|---|---|---|
| **A. Value not set** | SSM parameter absent for that stage | Dispatch `set-secret.yml` |
| **B. Not bound** | Secret set, but absent from that Lambda's `bind:` | Edit the stack + deploy |

Both must hold. A route can also need a **third** thing (an env var / base id) —
check what the DI factory reads on the lines *around* the secret.

## 1. Identify the secret, the function, and the stage

From the Sentry issue, read these tags — do not infer them:

- `environment` — **the URL's query filter lies.** A prod-filtered issue-stream link
  can open a `staging` issue. Trust the event's `environment` tag and
  `aws.lambda.function_name` (e.g. `staging-main-api`), nothing else.
- `app` / `function_name` — which Lambda. This is the binding target.
- `release` — **a release sha matching your recent merge is NOT evidence you caused it.**
  It only says what deployed last. Prove causation from the diff, not the tag.

Error shapes that land here:

- `Error: Secret "X" is not set` — thrown from `infra/config/secrets.ts` `getSecret`.
- `📊⚠️ …: X not bound — beacon is no-op` — a **soft** fail: `captureMessage` +
  `return null`. Nothing throws, so the feature silently does nothing. Treat an
  escalating soft-fail as equally real; it is data loss, not noise.

## 2. Eager vs lazy — decide whether a bind is even required

```bash
rg -n "getSecret\(|getSecretLazy\(" apps/plannix-services/src/apps/_shared/di/DependencyRegistry.ts | rg -i "<secret>"
```

- **`getSecret` (eager)** → the secret MUST be in that function's `bind:`. Bug B applies.
- **`getSecretLazy`** → reads SSM at runtime; no bind needed. Bug B does NOT apply —
  investigate IAM/SSM permissions instead. See `.docs/raw-sources/apps/plannix-services/.docs/LAZY_SECRETS.md`.

Read the surrounding lines: a client usually needs a base id / URL alongside the token.
If that comes from `infra/config/static-config.ts` it is compiled in and needs no wiring;
if from `env.ts` it needs its own stack entry.

## 3. Check the bind (bug B)

Grep the **accessor form**, not just the `SECRET_NAMES` constant — nested secrets are
bound as `airtable.marketing.secrets.apiToken`, so a constant-name grep reports a false
"bound nowhere". This exact mistake produced a wrong root-cause claim once already.

```bash
git show origin/staging:infra/stacks/frozen/api.ts | rg -n "<SECRET_NAME>|<accessor>"
git show origin/staging:infra/stacks/frozen/api.ts | rg -nE "^export function|new Function\(stack|functionName:"
```

Map each hit to its enclosing function with the second command — `api.ts` holds
main-api, internal-api and public-api, and a hit in one proves nothing about another.

The secret must ALSO be destructured from `use(SharedStack)` in that stack; add it there
too, or the bind won't compile.

## 4. Check the value (bug A)

**Local `aws` CLI usually CANNOT see prod.** Verify the account before believing any result:

```bash
aws sts get-caller-identity --query Account --output text
```

Compare against the Sentry event's `invoked_function_arn` account. If they differ, a
local `ParameterNotFound` is **meaningless** — it proves nothing, and reporting it as
evidence is a false finding. Skip to the workflow-log check below.

If the account matches, note the SST app name is **`backendv2`**, not the repo name:

```bash
aws ssm describe-parameters --region eu-central-1 \
  --parameter-filters "Key=Name,Option=Contains,Values=<SECRET_NAME>" \
  --query 'Parameters[].Name' --output text
```

Path shape: `/sst/backendv2/<stage>/Secret/<NAME>/value`.

## 5. Fix bug A — dispatch the workflow

`.github/workflows/set-secret.yml` resolves `source=github` through an **explicit env
map** (`secrets` is not indexable). A name missing from that map fails the run's own
guard, even when the repo secret exists.

```bash
gh secret list | rg "<SECRET_NAME>"          # repo secret present?
rg -n "<SECRET_NAME>" .github/workflows/set-secret.yml   # map line present?
```

Missing map line → add it (one line), and it must be on a **dispatchable ref**. Never
use `source=input` for a token: the value stays readable in run history.

```bash
gh workflow run set-secret.yml --ref <branch-or-staging> \
  -f stage=<stage> -f name=<SECRET_NAME> -f source=github
gh run watch <run-id> --exit-status
```

**Verify from the run log, not a local CLI call** — the runner holds the prod credentials:

```bash
gh run view <run-id> --log | awk -F'\t' '$2=="Set secret"' | tail -20
```

Proof is `STAGE: <stage>` plus `✔ Setting "<NAME>"`. `✔ Reloaded N functions` updates
already-deployed functions; it does NOT create a missing bind.

## 6. Fix bug B — stack edit + deploy

One line in the function's `bind:` array (plus the `use(SharedStack)` destructure).
Bind only what that function resolves — don't bind a whole family "for symmetry".

Verify with `pnpm check` from the repo root. If the worktree is fresh, `pnpm install`
first or the pre-push type-check hook cannot run. That hook runs full-repo `pnpm check`
on every `git push` and has **no bypass** (`--no-verify` does not skip it); pre-existing
errors on the base branch will block an unrelated push — report that, don't route around it.

No test covers Lambda bind wiring. Say so plainly rather than implying test coverage.

## 7. Report

State both halves separately and never imply the issue is resolved before the deploy:

```
✅ bug A: value set on <stage> (run <id>, "✔ Setting")
✅ bug B: bound to <function> (PR #<n>)
❌ still firing until staging→prod deploys
```

If only one half shipped, say which — and that the error will persist unchanged
until the other lands.
