---
name: leo-declutter
description: Use when asked to declutter ("declutter this repo", "go wild"), tidy, "marie kondo", prune or clean up the repo, its branches/worktrees, dead code, unused dependencies, stale comments, Claude config, or the memory dir — or when a periodic hygiene sweep is due.
---

# Declutter

A repo-plus-setup hygiene sweep. Scouts find, the developer picks, edits land in small
verified batches, everything outward goes through a draft PR. Deletion needs **proof**,
never staleness or a scan hit alone.

## 0. Scope first

The request rarely names a target ("go wild" still doesn't). Before any investigation, ask
via `AskUserQuestion` (multiSelect) which areas, each with a time/cost estimate. Skip the rest.

| Area | Cost | Output |
|---|---|---|
| Branches + worktrees | ~10 min | deletions (landed only) |
| Dead code + deps | 1–3 h | draft PR |
| Stale comments | 1–2 h | same or 2nd draft PR |
| Claude setup + memory | ~30 min | proposals → approval → apply |

## 1. Branches

**REQUIRED:** run `prune-landed-branches`. Stale/held rows are reported, never deleted
here; an unlanded branch is deleted only when the developer names it (patches first).

## 2. Scout in parallel (read-only)

One message, ≤3 Sonnet scouts, strict output contracts, OPEN_QUESTIONS instead of
questions:
- **Dead code:** the repo's Dead-code command (Orchestrator key; e.g. `pnpm knip` + `pnpm sherif`); grep each hit in
  every source root, handler/entry-point strings and workflows. Bucket SAFE / SUSPECT.
- **Comments:** `node ${CLAUDE_PLUGIN_ROOT}/skills/9-quality-projects/leo-declutter/scripts/scan-comments.mjs <repo> <scratchpad>/comments.txt`
  then hand-sort hits against codestyle § Comments (history, plan pointers, dividers,
  commented-out code, orphan `.docs` paths).
- **Setup + memory:** always-loaded token budget, broken symlinks, dead hooks, memory
  duplicates / redundant-with-rules / shipped / contradicted (verify each with one command).

## 3. Edit in batches — one commit each, the repo's Typecheck command (forced past the cache (root run per `Typecheck policy`; with `pre-push hook`, filtered to the touched packages) green before each

Work in a fresh worktree off `origin/<Integration branch>` (the Base branch when unset, or when the
developer wants the prod path), install dependencies first. Run the dead-code tool there, never in the primary checkout.

1. **Files + deps.** Lockfile diff must be deletions only. Keep anything tied to an open
   ticket (`@deprecated … <ticket id>`, a pending backfill) or a branch in flight.
2. **Un-export.** the Dead-code command's autofix for exports and types (e.g. `pnpm knip --fix --fix-type exports,types`), then `git checkout --` every
   `index.ts` barrel, file declaring a TS `namespace` (e.g. a vendor `*.types.ts`) and
   `*.events.ts`. A barrel type error → restore that
   one `export`. Then `biome lint --only=correctness/noUnusedVariables --max-diagnostics=500`
   on the touched files and delete the locals that just died.
3. **Commented-out code** (agent). 4. **History comments** (agent): rewrite to current
   behavior, keep a one-line constraint-reason, comments only. Verify every agent batch:
   `git diff | grep '^[-+]' | grep -v '^[-+]\s*\(//\|\*\|/\*\|{/\*\)'` shows no code. A hit
   that is a code line with a trailing comment passes only if the code part is identical.

Open one draft PR with deliberately-skipped items listed; land via `ship`.

## 4. Setup + memory — propose, then apply on approval

- **First:** `cp -R` the memory dir (and any non-git tree) to the scratchpad. Edits there
  are unrecoverable otherwise.
- Regex only the exact target (`[[slug]]` whose `slug.md` doesn't exist → `` `slug` ``). No
  "tidy leftovers" passes. After: `diff -r <backup> <dir>` — every changed line must be a link
  change; anything else → restore that file from the backup.
- Disabled skills: move dirs to `~/.claude/skills-archive/`; **keep** their
  `skillOverrides` entries — removing them re-enables the skills.
- Plans older than 30 days → `.claude/plans/archive/`.
- Repo config (rules, hooks) ships as its own small PR.

## Traps

| Trap | Fix |
|---|---|
| `git add a b c` where one path is already `git rm`-ed → stages nothing, so `&& git commit` never runs | add only live paths, commit, check `git show --stat HEAD` |
| Pre-commit Biome `--unsafe` rewrites after your check | re-run the Typecheck command after the commit; no `--no-verify` |
| GitHub CONFLICTING on a file the base renamed, local merge clean | rebase the feature branch (standing consent, feature branches only), re-run the Typecheck command, `--force-with-lease`; a real rebase conflict → stop |
| `gh pr merge --delete-branch` from a worktree checks out the base there | merge without the flag, delete local + remote by hand |
| New worktree pre-push hook fails on otel types | it lacks `node_modules`: run the install command |

## Report

TL;DR table, one row per picked area (before → after; branches/setup rows show counts, not
PRs), then: PR links, what was deliberately left, open questions, one `Next:`.
