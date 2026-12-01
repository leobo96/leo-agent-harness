# Dev servers (Plannix values for `leo-dev-servers`)

Servers, env files and the install command are the keys in `plannix-keys`. The generic steps are `leo-dev-servers`; these are the Plannix preflight checks and rules.

## Preflight values
| Check | Command | Needs |
|---|---|---|
| Disk | `df -h /` | at least 8 GB free (`apps/web/.next` grows to about 7 GB, `.turbo` about 10 GB) |
| Node | `source ~/.nvm/nvm.sh && nvm use <version in .nvmrc>` | matches `.nvmrc` (an older patch crashed once) |
| Env files in the worktree | `apps/web/.env.local`, `apps/web/better-auth.db`, `bruno/.env`, `infra/.env.leonardo` | copy from the primary with `cp -n` if missing |
| Gateway line | the active `NEXT_PUBLIC_COMMON_GATEWAY_URL` line in `$W/apps/web/.env.local` is `https://n3vwj7gbwc.execute-api.eu-central-1.amazonaws.com` (leonardo's cdnGateway) | another host (for example the primary's `rpfwkn748f`) gives a 502 on accept-terms: comment it out, add the leonardo one, say so in one line |
| Auth DB schema | from `apps/web`: `npx -y @better-auth/cli@1.4.21 migrate --config src/lib/auth/auth.ts -y` | only with web stopped; adds `rateLimit` and `termsAcceptedAt`, otherwise sign-in 500s |

Start from the worktree: `echo y | pnpm backend:leo` (wait for `Deployed:`, 2-10 minutes), then `NODE_OPTIONS="--max-old-space-size=8192" pnpm web` (port 3000), then verify and sign in at `https://localhost:3000/signin` with the `bruno/.env` credentials (copying env files and signing in: `local-login`).

## Rules for the personal stage
- `pnpm backend:leo` runs `sst dev --stage=leonardo`: it deploys live-Lambda stubs and then keeps running. Never wait for it to exit; watch the log for `Deployed:` or a failure and kill it by PID (a hook blocks `pkill`). Tell coders this in the brief.
- `echo y | pnpm backend:leo`: SST asks "run this stage in dev mode?" because leonardo was deployed before, which is expected. Pipe `y` and do not ask; any other stage still asks.
- `pnpm backend:leo` is pre-approved for stack verification. Ask for an explicit yes in the current turn for another developer's stage (`backend:jimmy`, `backend:edo`, `backend:dw`), `sst deploy` on a non-personal stage, and `sst dev` outside the leonardo stage.
- To verify a real bundle (zip contents, cold start, import errors) use `sst deploy --stage=leonardo`: `sst dev` is not representative. A deploy to the leonardo stage is approved whenever a process that exits is needed.

## Failure signatures
| What you see | Cause | Fix |
|---|---|---|
| "Internal server error" on every page, log has `Turbopack ... PoisonError` or `Failed to open ...next-panic...log` | disk full | stop web by PID, `rm -rf apps/web/.next`, restart |
| Web exits, log has `v8 Heap::CollectGarbage` | Node out of memory at the default limit | start with `NODE_OPTIONS=--max-old-space-size=8192` |
| Web exits, `Assertion failed: (env) != nullptr` after sign-in | native crash on an older Node patch | use the `.nvmrc` version |
| Page renders but data never loads, requests fail with `net::ERR_FAILED` | CORS: the backend allows only some localhost ports | use port 3000 |
| Feature missing, old UI | web started from the primary checkout on another branch | start from the right worktree |
| `analyze-holdings-file` 500 and a browser JSON parse error | the instrument search on the shared common-dev gateway was slow, so the request passed API Gateway's 30 s limit | transient; re-test the gateway by hand (header `cdn_api_key`, not Authorization); if it returns data, retry the upload |
| 401 on `POST /webhooks/plannix-app` at sign-in, or on `/api/auth/token` before sign-in | login-event webhook auth; expected before sign-in | harmless |
