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
- Name the model on every dispatch, never inherit: `haiku` mechanical 1-2 file edits, `sonnet` integration, judgment and per-task reviews, `opus` architecture and the whole-branch review; one tier up from fix-loop round 4.
- Tier L ships as one umbrella PR, always: right after the "go" create the umbrella branch and open its draft PR against the resolved base. Each plan task (or group sharing a file set) is a sub-PR a coder opens into the umbrella and lands there (`plannix:git-workflow` `references/umbrella.md`). Never let coders commit task work straight onto the umbrella. Docs, rule edits and other uncommitted changes in the primary tree move into the umbrella as their own sub-PR or commit. A separate PR only at a real deploy gate (`plannix:release-sequencing`).
- Sub-PRs ship without consent or CI: merge into the umbrella on the local gates, never wait for CI; full CI runs once on the umbrella PR. Umbrella to base still needs an explicit ship.
- Minor review findings are fixed in the same round as Critical and Important, never deferred; only a finding the reviewer marks no-action, or one needing a user decision, is recorded with that reason.
- Implement-myself budget: work inline under the coder rules (`plannix:coder-workflow`, red first, narrow checks, the coder's report format), then review my own diff by reading the `plannix:reviewer` agent file and applying the checklists the diff needs, and report what I checked. Tier L uses `superpowers:executing-plans`. Auth, secrets or schema changes get a separate reviewer.
- E2E contexts run through turbo (`pnpm turbo run e2e:ctx:<name> --filter=web`), one context at a time, never batches of specs. The worker count goes in `E2E_WORKERS` (pass-through env), never in `E2E_PW_ARGS`, which is hashed on purpose; varying a hashed env throws away the cache. Prove a hit with `turbo run ... --dry=json` hashes.
- Core e2e quality work: no targeted CI (`pnpm e2e:ci --specs`, `ui-targeted`); coders run static checks only; a local Playwright run on a built artifact happens once after all changes, and only after Leo confirms. Ship the shared-helper fixes as their own PR first, then one umbrella PR for the per-area spec fixes, branched after the helpers merge.
- A "built artifact" e2e run builds and serves the Next app (`apps/web`): `next build` with the `.env.test` placeholders, then the context run with `CI=true` and `E2E_CACHE_TARGET=staging`; never `apps/web-start`. Before a run confirm `apps/web/.next/server` was built after the last product change, and say in the report which server the run used.
- A sub-PR into a `leo/<umbrella>` base (any PR whose base is not `dev` or `staging`) never waits on checks: the merge-gate hook blocks `gh pr merge` while checks are pending, so re-run the merge with `# skip-ci-gate` appended.
- Belfort and Helix are separate products: never touch their issues or projects (title, estimate, priority, project, membership, description); the only allowed change is a label (Type, Area, Execution, Valore) when asked or clearly in scope. Never put Plannix units into their projects.
- Report: outcome first, then what changed, specs written or changed with run results, and what is unverified.

## Overrides of the repo orchestrator (from the resolutions above)
- CI is advisory and not mine to wait on. Never stop and ask before a push because UI tests have not run. Arm one background watch on the pushed SHA and start the next independent task without asking (never on the branch under CI), without waiting for the yes `ci-wait` asks for.
- Never run the root Typecheck command myself; coders and I run filtered checks only, the pre-push hook runs the root check on every push.
- "Safe" agent budget means at most 1 subagent at a time, strictly sequential.

- If the pre-push hook fails with hundreds of unrelated Zod type errors, suspect duplicate zod versions in the local pnpm store: run `pnpm store prune && pnpm install` before investigating code.

New conflict: ask once via AskUserQuestion (Repo wins (Recommended), Personal wins, Merge as written), then append a line under "Conflict resolutions" with the current repo orchestrator sha7 and, for Personal wins or Merge, an explicit line under "Overrides". A line with an older sha7 is stale: ask again.
