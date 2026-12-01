---
name: leo-working-with-plannix
description: Use when working in the Plannix repo with the leo-orchestrator, or when the repo's plannix:orchestrator changed. Holds Leo's resolutions of conflicts with the repo orchestrator, his extras and his overrides; the orchestrator asks about new conflicts once and saves them here.
---

# Working with plannix

In a Plannix session the repo's `plannix:orchestrator` leads and these lines adjust it. Resolutions of conflicts between the two are asked once and saved below. Skill and agent names are the `plannix:` ones.

## Conflict resolutions
- CI waiting | repo: leo-fix-ci watch proposes one task, started only on a yes | personal: CI is advisory, start the next task without asking | choice: Personal wins | sha7: 58975be
- Type check | repo: orchestrator runs the root Typecheck command before push | personal: never run an unfiltered type check | choice: Personal wins (rely on the pre-push hook) | sha7: 58975be
- Safe agent budget | repo: Safe = 2 subagents | personal: Safe = 1 subagent | choice: Personal wins | sha7: 58975be
- UI PR screenshots | repo: required, before and after at 1440 and 390 | personal: never capture or ask | choice: Repo wins | sha7: 58975be

## Extras (no repo counterpart)
Read `references/extras.md` before dispatching or merging.

## Overrides of the repo orchestrator
CI waiting, the root typecheck, the Safe agent cap and UI PR screenshots are the policy keys in `references/plannix-keys.md` (`CI wait policy`, `Typecheck policy`, `Safe agent cap`, `UI PR screenshot policy`); the resolutions above record why.

- If the pre-push hook fails with hundreds of unrelated Zod type errors, suspect duplicate zod versions in the local pnpm store: run `pnpm store prune && pnpm install` before investigating code.

New conflict: run `leo-orchestrator-sync` (the format is in `leo-orchestrator-playbook` → `references/repo-orchestrator.md`, Resolution lines).

## References
- `references/plannix-keys.md`: the `## Orchestrator` keys to paste into the Plannix CLAUDE.md for the generic skills.
- `references/extras.md`: the repo rules with no repo counterpart.
- `references/bruno-and-stages.md`: Bruno env files, stage URLs, signing in, Better Auth and Mixpanel access.
- `references/git-flow-plannix.md`, `references/ship-plannix.md`, `references/ship-consent-and-ci.md`, `references/secrets-bound-or-lazy.md`: values for `leo-ship`, `leo-promote`, `leo-hotfix`, `leo-backport`, `leo-preflight`.
- `references/sentry-plannix.md`, `references/tracking-plannix.md`: values for `leo-triage-errors` and `leo-tracking-audit`.
- `references/feature-work-plannix.md`: values for `leo-feature-strategy` and `leo-feature-ops`.
- `references/support-data-model.md`, `references/support-deflection-strategy.md`, `references/support-wiki-ids.md`: values for `leo-support-deflection-wiki`.
- `references/stored-shape-plannix.md`, `references/infra-plannix.md`: values for `leo-stored-shape-migration`, `leo-cfn-export-removal`, `leo-full-wipe-stage`.
- `references/secret-plannix.md`: error shapes and eager-or-lazy facts for `leo-fix-secret-issue`.
- `references/refactor-traps-plannix.md`: the Plannix migration traps for the module refactor (the target shape is generic: `leo-ddd-fcis` → `references/refactor-target-shape.md`).
- `references/comms-plannix.md`, `references/storybook-plannix.md`, `references/dev-servers-plannix.md`, `references/dev-servers-failures.md`, `references/local-login.md`: values for `leo-team-comms`, `leo-storybook-run` and `leo-dev-servers`.
- `references/secret-bind-and-value-checks.md`, `references/secret-fix-a-and-b.md`: the secret runbook for `leo-fix-secret-issue`.
- `references/prototype-plannix.md`, `references/refactor-pillars-plannix.md`: values for `leo-prototype-feature` and the module refactor in `leo-ddd-fcis`.
- `references/wiki-plannix.md`: wiki keys, Italian layout and domain article template for `leo-curate-wiki`.
- `references/e2e-audit-plannix.md`: the E2E audit layout (UI project, spec folders, critical journeys, arguments) for `leo-test-audit`.
