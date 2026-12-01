# Bruno, stages and sign-in

Never print secret values; read a key with `grep '^KEY=' bruno/.env` into an env var.

## What each file is
- `bruno/.env` holds the personal SST stage URLs plus account-wide keys (`CI_AUTH_EMAIL`, `CI_AUTH_PASSWORD`, `PLANNIX_API_KEY`, `CI_ID_TOKEN`, `CDN_GATEWAY_URL`, `CDN_API_KEY`, the Mixpanel tokens). Its `INTERNAL_API_URL` (a raw execute-api host) is right for the personal stage and resolves to no API in the prod account: a prod user id against it returns 500, which is a wrong-stage error, not a handler bug. Do not "fix" it.
- `bruno/environments/prod.bru` has `INTERNAL_API_URL`, `MAIN_API_URL` and `PUBLIC_API_URL` as `https://api.plannix.co/{internal,main,public}-api` and `CI_BASE_URL` as `https://app.plannix.co`. `api.plannix.co` is an API Gateway custom domain (`aws apigatewayv2 get-api-mappings --domain-name api.plannix.co`). Prod Lambdas live in `eu-central-1`: a list in another region returning 0 is not missing access.
- dev and staging env files have no `CI_*` vars: supply `CI_BASE_URL` (`https://dev.plannix.co`, `https://staging.plannix.co`) plus credentials.
- Secrets (`PLANNIX_API_KEY`, `ID_TOKEN`) are `vars:secret`, empty under the Bruno CLI: pass with `--env-var` or read from `bruno/.env` (account-wide, valid against prod).

## Signing in (prod and staging)
- Flow: POST `<base>/api/auth/sign-in/email` (Origin header, cookie jar), GET `/api/auth/token`, bearer as `--env-var ID_TOKEN=...`; delete the jar and token files afterwards.
- The `bruno/.env` credential pair is the one that signs in on app.plannix.co; the literal inside `prod.bru` may be stale. Do not override `prod.bru` credentials with `--env-var CI_AUTH_*` blindly (it once locked sign-in with HTTP 429). One attempt per credential; on a failure stop and report.
- Prod writes still get one confirmation first. `/roadmap/commands` `regenerate` with this bearer works on prod to retrigger a roadmap.
- `bru` is not on PATH and `npx @usebruno/cli` or `pnpm exec bru` can fail: the binary is `apps/plannix-services/node_modules/.bin/bru`, run with cwd `bruno/` (`bru run "_setup/Sign In.bru" "<request>.bru" --env staging`); run a temporary `.bru` copy inside `bruno/` and delete it afterwards. Responses with `next_cursor` need a manual loop.
- `bruno/internal-api/migrations/*.bru` sit behind `requireInternal`: the CI sign-in user gets 403. Ask Leo for an internal-user token or have him run it; do not grant roles.

## Local scripts and other systems
- `CDN_GATEWAY_URL` in bruno already ends in `/be-common-api` while the backend builds `${CDN_GATEWAY_URL}/be-common-api`: pass `MarketDataClient` the bruno value as `baseUrl` directly. A personal stage's own cdn_gateway url is not the shared catalog host (timeouts).
- Better Auth users live in Postgres on the shared RDS instance (databases `betterauth_prod|staging|dev`). The credentials are commented in `bruno/.env` under "Option 2: Separate components"; the `# BETTER_AUTH_DATABASE_URL` line is a placeholder. There is no local `psql`: run a node script with `require.resolve("pg")` from `apps/web`, `ssl: { rejectUnauthorized: false }`, `SET default_transaction_read_only = on`; print counts or booleans, never emails. Never report Better Auth as unreachable before trying this.
- `MIXPANEL_PROJECT_TOKEN_EU` in `bruno/.env` is the PROD server-side project; `MIXPANEL_PROJECT_TOKEN` is the browser project. The non-prod server project's token is only reachable through the Mixpanel MCP. Before any direct post, fetch the target project's token with `Get-Project-Token` and compare hash prefixes; never trust a token's file of origin.
