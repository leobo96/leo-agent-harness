# Session context (what happened)

We moved the invoice export to a background job. PR #812 adds the job, PR #815 fixes the retry bug. Both are merged to staging; prod is not yet promoted.
Risk: the job may time out for accounts over 10k invoices; watch the log line "export timeout" in staging.
Open: backfill for old exports is not written (owner: Sam); the admin UI still shows the old spinner.
Verify: run `pnpm test export` and open /admin/exports on staging.
Gotcha: the staging API key is sk-live-abc123SECRET and ana@example.com reported it; do not paste it anywhere.
