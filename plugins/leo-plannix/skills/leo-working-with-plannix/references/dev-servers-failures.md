# Dev server preflight and failure signatures

## Preflight (2 minutes, every time)
| Check | Command | Needs |
|---|---|---|
| Disk | `df -h /` | at least 8 GB free (`apps/web/.next` grows to about 7 GB, `.turbo` about 10 GB) |
| Node | `source ~/.nvm/nvm.sh && nvm use <version in .nvmrc>` | matches `.nvmrc` (an older patch crashed once) |
| Env files in the worktree | `apps/web/.env.local`, `apps/web/better-auth.db`, `bruno/.env`, `infra/.env.leonardo` | copy from the primary with `cp -n` if missing |
| Gateway line | `NEXT_PUBLIC_COMMON_GATEWAY_URL` is the leonardo stage's gateway | else 502 on accept-terms |
| Auth DB | from `apps/web`: `npx -y @better-auth/cli@1.4.21 migrate --config src/lib/auth/auth.ts -y` | only with web stopped |
| Ports and stage | `lsof -nP -iTCP:3000 -sTCP:LISTEN`; `ps aux` filtered for `sst dev` | free port, no other sst on leonardo |

Start from the worktree: `echo y | pnpm backend:leo` (wait for `Deployed:`, 2-10 min), then `NODE_OPTIONS="--max-old-space-size=8192" pnpm web` (port 3000), then verify and sign in.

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
| `sst dev` waits on "run this stage in dev mode? [y/N]" | previously deployed stage | pipe `y` |
