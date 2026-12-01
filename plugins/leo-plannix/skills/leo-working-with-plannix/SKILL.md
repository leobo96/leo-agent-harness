---
name: leo-working-with-plannix
description: Use when working in the Plannix repo with the leo-orchestrator, or when the repo's plannix:orchestrator changed. Holds Leo's resolutions of conflicts with the repo orchestrator, his extras and his overrides; the orchestrator asks about new conflicts once and saves them here.
---

# Working with plannix

In a Plannix session the repo's `plannix:orchestrator` leads and these lines adjust it. Resolutions of conflicts between the two are asked once and saved below, one line per topic with the repo orchestrator sha7 (an older sha7 is stale: ask again). Skill and agent names are the `plannix:` ones.

## Conflict resolutions
- CI waiting | repo: leo-fix-ci watch proposes one task, started only on a yes | personal: CI is advisory, start the next task without asking | choice: Personal wins | sha7: 58975be
- Type check | repo: orchestrator runs the root Typecheck command before push | personal: never run an unfiltered type check | choice: Personal wins (rely on the pre-push hook) | sha7: 58975be
- Safe agent budget | repo: Safe = 2 subagents | personal: Safe = 1 subagent | choice: Personal wins | sha7: 58975be
- UI PR screenshots | repo: required, before and after at 1440 and 390 | personal: never capture or ask | choice: Repo wins | sha7: 58975be

## Extras (no repo counterpart)
Read `references/extras.md` before dispatching or merging.

## Overrides of the repo orchestrator (from the resolutions above)
- CI is advisory and not mine to wait on. Never stop and ask before a push because UI tests have not run. Arm one background watch on the pushed SHA and start the next independent task without asking (never on the branch under CI), without waiting for the yes `ci-wait` asks for.
- Never run the root Typecheck command myself; coders and I run filtered checks only, the pre-push hook runs the root check on every push.
- "Safe" agent budget means at most 1 subagent at a time, strictly sequential.

- If the pre-push hook fails with hundreds of unrelated Zod type errors, suspect duplicate zod versions in the local pnpm store: run `pnpm store prune && pnpm install` before investigating code.

New conflict: ask once via AskUserQuestion (Repo wins (Recommended), Personal wins, Merge as written), then append a line under "Conflict resolutions" with the current repo orchestrator sha7 and, for Personal wins or Merge, an explicit line under "Overrides". A line with an older sha7 is stale: ask again.

## References
- `references/plannix-keys.md`: the `## Orchestrator` keys to paste into the Plannix CLAUDE.md for the generic skills.
- `references/extras.md`: the repo rules with no repo counterpart.
- `references/bruno-and-stages.md`: Bruno env files, stage URLs, signing in, Better Auth and Mixpanel access.
- `references/git-flow-plannix.md`, `references/ship-plannix.md`, `references/ship-consent-and-ci.md`, `references/secrets-bound-or-lazy.md`: values for `leo-ship`, `leo-promote`, `leo-hotfix`, `leo-backport`, `leo-preflight`.
- `references/sentry-plannix.md`, `references/tracking-plannix.md`: values for `leo-triage-errors` and `leo-tracking-audit`.
- `references/feature-work-plannix.md`: values for `leo-feature-strategy` and `leo-feature-ops`.
- `references/support-data-model.md`, `references/support-deflection-strategy.md`, `references/support-wiki-ids.md`: values for `leo-support-deflection-wiki`.
- `references/stored-shape-plannix.md`, `references/infra-plannix.md`: values for `leo-stored-shape-migration`, `leo-cfn-export-removal`, `leo-full-wipe-stage`.
- `references/comms-plannix.md`, `references/storybook-plannix.md`, `references/dev-servers-plannix.md`, `references/dev-servers-failures.md`, `references/local-login.md`: values for `leo-team-comms`, `leo-storybook-run` and `leo-dev-servers`.
- `references/secret-bind-and-value-checks.md`, `references/secret-fix-a-and-b.md`: the secret runbook for `leo-fix-secret-issue`.
- `references/prototype-plannix.md`, `references/refactor-pillars-plannix.md`: values for `leo-prototype-feature` and the module refactor in `leo-ddd-fcis`.
- `references/wiki-plannix.md`: wiki keys, Italian layout and domain article template for `leo-curate-wiki`.
