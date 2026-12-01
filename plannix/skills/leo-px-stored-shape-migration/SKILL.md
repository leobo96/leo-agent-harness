---
name: leo-px-stored-shape-migration
description: Use when changing a DAO's stored shape, flattening/nesting a row, or renaming persisted keys the web reads or writes. Runs a multi-PR migration of a persisted DynamoDB row shape plus its web wire (storage → dual wire → web switch → drop old wire → heal → cleanup) with deploy-safe gates.
---

Drive a stored-shape migration for `$ARGUMENTS` (the DAO or row being reshaped).

The full reference, with the worked demographics example, is in the repo:
`.docs/raw-sources/apps/plannix-services/packages/experiment-hono-apps/.docs/STORED_SHAPE_MIGRATION.md`.
Read it first; this file is the checklist.

## 0. Spec (local, never committed)

1. Brainstorm, then write `.claude/plans/leo-<name>-spec.md` with:
   - the target DAO;
   - the stored-shape table (detect by an explicit `shape_version` marker, never by key names);
   - the rule that nulls fields outside the current branch;
   - the PR split.
2. State in the spec that rollback is unavailable once PR 1 ships (roll forward only).
3. Create a Linear parent issue plus one sub-issue per PR with the `leo-create-linear-issue` skill.

## 1. One plan and one PR per step

For each step, write a plan with `superpowers:writing-plans` (it links the spec, doesn't restate
it), execute it (subagent-driven or native), run one final review on the most capable model,
then use `ship`. PRs target `staging`, open as drafts, and back-port to `dev`.

| Step | Wire | Merge only when |
|------|------|-----------------|
| PR 1: backend storage, heal command, reconcile call | unchanged; pin it with a characterization test first | — |
| PR 2a: backend dual wire (GET emits both shapes; edit accepts either and 400s on a mixed payload) | old + new | PR 1 live in prod |
| PR 2b: web moves to the new shape (API, forms, optimistic update, stories/CT/Playwright) | new | 2a **live in prod** |
| PR 3: drop the old wire; old input keys become `z.never()` | new | 2b live in prod (24 h for stale tabs is optional; ask) |
| PR 4: cleanup (delete legacy read paths + heal; keep the marker + a warning on unmarked reads) | — | scan gate below, re-run right before merge |

"Live in prod" means `git merge-base --is-ancestor <sha> origin/master` **and** a green
`deploy-prod.yml` run for that SHA. A merge to `staging` alone is not enough.

## 2. Heal (after PR 1 is live)

1. The developer sends the Bruno requests from the Bruno app. You have no prod `ID_TOKEN`, and
   `bruno/.env` points at a personal stage.
   With read-only prod access a backfill cannot be a local `--apply` runner: ship it as an API-triggered, idempotent, deletable migration with dry-run and apply requests and a cursor for the lambda time budget.
2. **Test one user first:** pick one legacy row (read-only scan), ask for `Reconcile App Data
   (single user)`, then `get-item` it (key names only) and confirm marker, new keys and no old
   keys.
3. Then `Reconcile App Data (ALL users)` on prod, staging and dev.
4. Track progress with a background scan that prints the id **list** and counts it. Never use
   `--select COUNT --output text`: it prints one count per page.

## 3. Classify the rows that are left (read-only)

For each unmarked row, check three sources:

- **BetterAuth:** DB `betterauth_<env>`. Credentials are the commented `BETTER_AUTH_DB_*` lines
  in `apps/web/.env.local`.
  - Use `pg` from `apps/web/node_modules` (there's no `psql`).
  - Open the session with `options: "-c default_transaction_read_only=on"`.
  - Join on `"user"."plannixId"`.
- **Cognito:** `list-users --filter 'sub = "<sub>"'`. Prod pool is `eu-central-1_kzNHgbGmg`.
- **`user-data-raw`:** does the user have an `AUTH` row? The reconcile starter enumerates only
  those.

Then:
- a real user → single-user reconcile;
- an orphan (in neither identity store), an email key, or a literal key like `:user_id` →
  ignore.

The PR 4 gate is **0 unmarked rows with a real identity** on all three environments.

Always use `AWS_PROFILE="Connection 3"` and `AWS_REGION=eu-central-1`; that profile is read-only.
Print key names, flags and dates, never PII values.

## 4. Close out

- Move each Linear issue to Done when its PR is **in prod**. Comment the heal numbers on the
  parent.
- Report the rulings and deferred minors from every plan's ledger to the developer.
- Update the repo doc above with anything new this migration taught.
