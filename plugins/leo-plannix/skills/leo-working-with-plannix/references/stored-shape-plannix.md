# Stored-shape migrations on Plannix

Values for `leo-stored-shape-migration` beyond the keys in `plannix-keys`.

- Worked example and full reference: `.docs/raw-sources/apps/plannix-services/packages/experiment-hono-apps/.docs/STORED_SHAPE_MIGRATION.md`. Read it first.
- PRs target `staging` as drafts and back-port to `dev`; "live in prod" is `git merge-base --is-ancestor <sha> origin/master` plus a green `deploy-prod.yml` run for that SHA.
- Heal: the developer sends the Bruno requests from the Bruno app (no prod `ID_TOKEN`; `bruno/.env` points at a personal stage), for example `Reconcile App Data (single user)` then `(ALL users)` on prod, staging and dev.
- Classifying leftovers: BetterAuth DB `betterauth_<env>` (credentials are the commented `BETTER_AUTH_DB_*` lines in `apps/web/.env.local`, use `pg` from `apps/web/node_modules`, open with `options: "-c default_transaction_read_only=on"`, join on `"user"."plannixId"`); Cognito `list-users --filter 'sub = "<sub>"'` (prod pool `eu-central-1_kzNHgbGmg`); and the `user-data-raw` AUTH rows the reconcile starter enumerates.
- Always `AWS_PROFILE="Connection 3"` and `AWS_REGION=eu-central-1` (read-only). Print key names, flags and dates, never personal values.
