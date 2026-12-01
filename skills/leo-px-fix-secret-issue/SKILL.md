---
name: leo-px-fix-secret-issue
description: (plannix) Diagnose and fix a Sentry issue caused by a missing/unbound SST secret — separates "value not set" from "not bound to the function", then ships both halves.
disable-model-invocation: true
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

## Steps in references
Read the reference for the step you are on before you run it; never run a moved step from memory.

- Steps 3 and 4: check the bind (bug B) and the value (bug A): `references/bind-and-value-checks.md`
- Steps 5 and 6: fix bug A (workflow dispatch) and bug B (stack edit and deploy): `references/fix-a-and-b.md`

## 7. Report

State both halves separately and never imply the issue is resolved before the deploy:

```
✅ bug A: value set on <stage> (run <id>, "✔ Setting")
✅ bug B: bound to <function> (PR #<n>)
❌ still firing until staging→prod deploys
```

If only one half shipped, say which — and that the error will persist unchanged
until the other lands.
