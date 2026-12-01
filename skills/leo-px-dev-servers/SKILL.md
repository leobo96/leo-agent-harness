---
name: leo-px-dev-servers
description: Use when starting the dev servers for the current worktree: web (HTTPS) plus SST dev (leonardo stage), after checking the gitignored env files and the Better Auth DB.
---

"Start dev servers" means BOTH: `pnpm web` (HTTPS web app) and `pnpm backend:leo`
(`sst dev --stage=leonardo`). Run them from the worktree the session works in.

Absolute paths everywhere. `P=$(git worktree list --porcelain | awk '/^worktree /{print $2; exit}')` (primary checkout),
`W=$(git rev-parse --show-toplevel)` from the session's working directory.
Never echo a secret value; check files by existence, never `cat` them.

## 1. Env files — copy what's missing, never overwrite

| File in `$W` | Source in `$P` | Used by |
|---|---|---|
| `apps/web/.env.local` | same path | web |
| `apps/web/better-auth.db` | same path | web sign-in (local SQLite) |
| `bruno/.env` | same path | sign-in creds (`CI_AUTH_EMAIL` / `CI_AUTH_PASSWORD`) |
| `infra/.env.leonardo` | same path | sst dev (without it stacks deploy with empty JWKS / gateway URLs) |

For each: present in `$W` → keep it (`cp -n`). The worktree copy is often newer than the
primary's: the primary's `better-auth.db` lacks migrated columns, and its `.env.local`
points the gateway at another stage. Missing in both → `❌ <file> missing in primary` and stop.

## 2. Web env points at leonardo

The active (uncommented) `NEXT_PUBLIC_COMMON_GATEWAY_URL` line in `$W/apps/web/.env.local`
must be `https://n3vwj7gbwc.execute-api.eu-central-1.amazonaws.com` (leonardo's cdnGateway).
Another host (e.g. the primary's `rpfwkn748f`) → accept-terms 502. Comment out the wrong line,
add the leonardo one, and say so in one line.

## 3. Better Auth DB schema

Before web starts (never migrate or copy the DB under a running web server):

```bash
cd $W/apps/web && npx -y @better-auth/cli@1.4.21 migrate --config src/lib/auth/auth.ts -y
```

Adds missing tables/columns (`rateLimit`, `termsAcceptedAt`) — otherwise sign-in 500s.

## 4. Preconditions

- `$W/node_modules` missing → `pnpm -C $W install --frozen-lockfile --prefer-offline`.
- `pgrep -fl 'sst dev'` → one already running for leonardo (any worktree) holds the stage:
  report its path and stop; two `sst dev` on one stage fight over the Lambda bridge.
- `lsof -nP -iTCP:3000 -sTCP:LISTEN` → port busy: report the PID's cwd
  (`lsof -p <pid> | grep cwd`). Same worktree → reuse it; another worktree → ask before killing.

## 5. Start both (background, from `$W`)

Bash `run_in_background` for each, leading with `pwd`:

```bash
cd $W && pwd && pnpm backend:leo 2>&1
cd $W && pwd && pnpm web 2>&1
```

Then wait with ONE blocking loop per server on its output file (no repeated polls):
- web ready: `✓ Ready in` · failure: `Error|EADDRINUSE|ELIFECYCLE`
- sst ready: `✔  Deployed:` (2–10 min; strip ANSI first) · failure: `✖|Error:|ROLLBACK|ELIFECYCLE`

## Report

```
✅ env: .env.local ✓ · better-auth.db ✓ (migrated) · bruno/.env copied · .env.leonardo ✓
✅ web  https://localhost:3000  (worktree <name>)
✅ sst  leonardo deployed · cdnGateway n3vwj7gbwc
```

Then one line: sign in at `https://localhost:3000/signin` with the `bruno/.env` creds.
Both servers stay up until Leo says stop; kill them (and their child processes) before
the worktree is removed or the session ends.
