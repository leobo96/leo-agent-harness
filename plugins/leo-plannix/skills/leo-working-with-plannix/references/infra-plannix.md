# Infra operations on Plannix

Values for `leo-cfn-export-removal` and `leo-full-wipe-stage` beyond the keys in `plannix-keys`.

- SST commands run from `apps/plannix-services`; the personal stage is `leonardo` (default profile, account hosting only that stage; always `--region eu-central-1`).
- A full wipe also needs the retain-policy check in `sst.config.ts`: a second `app.setDefaultRemovalPolicy(...)` later in the file can silently override the first (seen on the leonardo stage).
- Wave 1 of a CFN export removal must be deployed on dev, staging and prod before wave 2 merges.
