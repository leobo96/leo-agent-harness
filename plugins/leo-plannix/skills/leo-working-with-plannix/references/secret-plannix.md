# Secrets (Plannix values for `leo-fix-secret-issue`)

Error shapes, the eager-or-lazy check and where each fact lives in this repo. The bind and value commands are in `secret-bind-and-value-checks.md`, the fixes in `secret-fix-a-and-b.md`.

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

