# Sentry on Plannix

Values for `leo-triage-errors` beyond the keys in `plannix-keys`.

- Run the script: `node "${CLAUDE_PLUGIN_ROOT}/scripts/leo-sentry-triage.mjs"` (flags: `--all` for noise and logs, `--period 24h|30d`). It prints the finished table and rollup; relay it. Credential: the personal user token (`sntryu_`) at `~/.claude/.sentry-triage-token`.
- Plannix's tag values are stage-prefixed (`prod`, `common-prod`, `vercel-production`); a bare `environment:production` matches nothing. Buckets: `prod` is backend and API, `common-prod` is the CDN, `vercel-production` is the frontend.
- `aws-backend` is a decommissioned project for the legacy SST `common` app and the only real inhabitant of the `production` environment value; its stack still takes live SaltEdge traffic, so its issues are real but not actionable here. Exclude it by project (`!project:aws-backend`), never by environment name, because `production` is also registered on `backendv2`.
- Non-prod set: `staging` (highest signal, always include), `dev` and `common-dev` (include by default), personal stages (`leonardo`, `edo`, `jimmy`, `dw`) only for the requester's own stage unless asked.
- A fix check by git is authoritative only for yes: Plannix squash-merges, so the original SHA is never an ancestor downstream.
