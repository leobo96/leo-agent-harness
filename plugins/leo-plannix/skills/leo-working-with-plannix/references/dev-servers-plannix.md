# Dev servers (Plannix values for `leo-dev-servers`)

Servers, env files and install command are the keys in `plannix-keys.md`. Plannix preflight, in this order:

## Web env points at leonardo

The active (uncommented) `NEXT_PUBLIC_COMMON_GATEWAY_URL` line in `$W/apps/web/.env.local`
must be `https://n3vwj7gbwc.execute-api.eu-central-1.amazonaws.com` (leonardo's cdnGateway).
Another host (e.g. the primary's `rpfwkn748f`) → accept-terms 502. Comment out the wrong line,
add the leonardo one, and say so in one line.

## Better Auth DB schema

Before web starts (never migrate or copy the DB under a running web server):

```bash
cd $W/apps/web && npx -y @better-auth/cli@1.4.21 migrate --config src/lib/auth/auth.ts -y
```

Adds missing tables/columns (`rateLimit`, `termsAcceptedAt`) — otherwise sign-in 500s.

## Preconditions

- `$W/node_modules` missing → `pnpm -C $W install --frozen-lockfile --prefer-offline`.
- `pgrep -fl 'sst dev'` → one already running for leonardo (any worktree) holds the stage:
  report its path and stop; two `sst dev` on one stage fight over the Lambda bridge.
- `lsof -nP -iTCP:3000 -sTCP:LISTEN` → port busy: report the PID's cwd
  (`lsof -p <pid> | grep cwd`). Same worktree → reuse it; another worktree → ask before killing.


## Rules for the personal stage
- `pnpm backend:leo` runs `sst dev --stage=leonardo`: it deploys live-Lambda stubs and then keeps running. Never wait for it to exit; watch the log for `Deployed:` or a failure and kill it by PID (a hook blocks `pkill`). Tell coders this in the brief.
- Start it as `echo y | pnpm backend:leo`: SST asks "run this stage in dev mode?" because leonardo was deployed before, which is expected for the personal stage. Pipe `y` there and do not ask; any other stage still asks.
- `pnpm backend:leo` is pre-approved for stack verification. Still ask for an explicit yes in the current turn for another developer's stage (`backend:jimmy`, `backend:edo`, `backend:dw`), `sst deploy` on a non-personal stage, and `sst dev` outside the leonardo stage.
- To verify a real bundle (zip contents, cold start, import errors) use `sst deploy --stage=leonardo`: `sst dev` is not representative. A deploy to the leonardo stage is approved whenever a process that exits is needed.

Sign in at `https://localhost:3000/signin` with the `bruno/.env` credentials. Failure fixes: `dev-servers-failures.md`; copying env files and signing in: `local-login.md`.
