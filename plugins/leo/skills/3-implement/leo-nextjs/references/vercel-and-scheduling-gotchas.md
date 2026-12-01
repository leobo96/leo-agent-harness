# Hosting and scheduling gotchas

## GitHub scheduled workflows
- **GitHub drops most `schedule` runs.** A cron of every 30 minutes ran 2 to 6 times a day, the first around midday. Run `gh run list --workflow <file>` before designing anything that assumes the cron cadence.
- A schedule keeps data fresher; the request path (scrape or compute on miss) stays the correctness path.

## Vercel previews and curl
- **Previews are behind Vercel Authentication.** Plain curl gets a 302. Use `vercel curl <path> --deployment <preview-url> -- <curl args>`.
- **Some sites block curl** (an IIS WAF answers 999) while the repo's own adapter works. Verify scrapers with the repo's script (for example `pnpm try-cinema <id>`), not curl.

## Upstash Redis
- A full store rejects writes: `maxmemory` with `noeviction` never evicts. Check `INFO` before assuming a write failure is a bug.
- The free tier has no backups. Keep a permanent copy elsewhere (an orphan branch or a bucket) for data that matters.
- A laptop `.env.local` that points at the production store is read-only by convention; previews may hold the read-write token (`vercel env ls`), so they write the same store.
