# Hosting, scheduling and store gotchas

Keys: `Deploy host`, `Data store` (`leo-vocabulary`).

## Scheduled CI workflows
- **The CI scheduler drops most `schedule` runs.** A cron of every 30 minutes can run only a few times a day. List the workflow's runs before designing anything that assumes the cron cadence.
- A schedule keeps data fresher; the request path (compute on a miss) stays the correctness path.

## Previews and curl
- **Previews on the `Deploy host` can sit behind its authentication.** Plain curl gets a redirect; use the host's own authenticated curl against the preview URL.
- **Some sites block curl** (a WAF answers with a non-standard status) while the repo's own adapter works. Verify scrapers with the repo's script, not curl.

## The `Data store`
- A full store rejects writes (a `noeviction` memory policy never evicts). Check the store's info before assuming a write failure is a bug.
- A free tier may have no backups: keep a permanent copy elsewhere for data that matters.
- A laptop env file that points at the production store is read-only by convention; previews may hold the read-write token (list the host's env), so they write the same store.
