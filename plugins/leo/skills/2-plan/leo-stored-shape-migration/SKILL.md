---
name: leo-stored-shape-migration
description: Use when changing a persisted row's stored shape or renaming persisted keys the web reads, or deciding whether two PRs must ship separately (backfills, projections, schema) or can share an umbrella. Multi-PR migration with deploy-safe gates; needs `Release branch`, `Data store`, `Identity stores`.
---

# Stored-shape migration

Drive the migration for `$ARGUMENTS` (the row or DAO being reshaped). Roles and tools come from the repo's `## Orchestrator` section (`leo-vocabulary`): `<base>`, `<release>` (the branch production ships from), the `Data store` and the `Identity stores`. An undefined key follows `leo-vocabulary`.

## 0. Spec (local, never committed)
1. Brainstorm, then write a local spec with: the target row, the stored-shape table (detect by an explicit `shape_version` marker, never by key names), the rule that nulls fields outside the current branch, and the PR split.
2. State in the spec that rollback is unavailable once PR 1 ships (roll forward only).
3. Create a tracker parent issue plus one sub-issue per PR with `leo-create-linear-issue`.

## 1. One plan and one PR per step
Write a plan per step (`superpowers:writing-plans`), execute it, run one final review on the most capable model, then ship. PRs target `<base>` as drafts and back-port as the repo requires.

| Step | Wire | Merge only when |
|------|------|-----------------|
| PR 1: backend storage, heal command, reconcile call | unchanged; pin it with a characterization test first | none |
| PR 2a: backend dual wire (GET emits both shapes; edit accepts either and rejects a mixed payload) | old and new | PR 1 live in prod |
| PR 2b: web moves to the new shape (API, forms, optimistic update, stories, tests) | new | 2a live in prod |
| PR 3: drop the old wire; old input keys become `z.never()` | new | 2b live in prod (stale tabs: ask about a 24 h wait) |
| PR 4: cleanup (delete legacy read paths and heal; keep the marker and a warning on unmarked reads) | none | the scan gate below, re-run right before merge |

"Live in prod" means `git merge-base --is-ancestor <sha> origin/<release>` and a green production deploy run for that SHA (`Release deploy checks`); a merge to `<base>` alone is not enough.

## 2. Heal (after PR 1 is live)
1. Without a production token you cannot run a local `--apply` backfill: ship it as an API-triggered, idempotent, deletable migration with dry-run and apply requests and a cursor for the function time budget; the developer sends the requests.
2. Test one user first: pick one legacy row (read-only scan), reconcile it, read it back (key names only) and confirm the marker, the new keys and no old keys.
3. Then reconcile all users on each environment. Track progress with a background scan that prints the id list and counts it; never `--select COUNT --output text`, which prints one count per page.

## 3. Classify the rows that are left (read-only)
For each unmarked row check the `Identity stores`: a real user gets a single-user reconcile; an orphan (in no identity store), an email key or a literal placeholder key is ignored. The PR 4 gate is zero unmarked rows with a real identity on every environment. Use the read-only profile only; print key names, flags and dates, never personal data.

## 4. Close out
Move each tracker issue to Done when its PR is in prod and comment the heal numbers on the parent. Report the rulings and deferred minors from every plan, and update the repo's own migration doc with what this migration taught.

## Also covers
- **Release sequencing:** When deciding whether two PRs must ship separately or can share an umbrella: read `references/release-sequencing.md`.
