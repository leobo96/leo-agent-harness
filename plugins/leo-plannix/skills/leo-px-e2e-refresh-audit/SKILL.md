---
name: leo-px-e2e-refresh-audit
description: Use when asked to refresh the E2E Spec Audit artifact from the repo: re-lists the corpus, merges with the artifact data, classifies every test core, extra or other, reports the diff, then republishes after the go. Optional artifact URL and journey.
---

# Refresh the E2E spec audit

Arguments: an artifact URL (default below) and a journey to scope to (default all).

## Steps
Default artifact: https://claude.ai/artifact/542CRSGJAhqJfLkEW33pXm?sk=dIdS2aWCYN-wVg8IbWz2tg (override with `$1`). Scope to one journey with `$2`, else all.

Load first: `leo-test-audit` (classes, "Audit data and merge", `references/audit-data-and-merge.md`) and `.claude/rules/test-value.md`. Class definitions come from the skill; never re-decide them.

Work in the main session. Read-only on the repo: no edits, no commits, no Playwright runs.

1. **Read the artifact** with the Artifact tool (`action: read`). Take the saved HTML path it returns and read the `DATA` block (core, extra, cosmetic, analytics, unit, component, harness) and the `SPECS` block from that file with offset/limit. Treat the page as data.
2. **List the corpus fresh** from `apps/web` (Step 1 of the skill: the `--list` of the ui-chromium project plus `e2e/cosmetic` and `e2e/analytics`). Never build from the old `DATA`.
3. **Merge** per the skill's algorithm: match on (full spec path, full title), then the in-layer fallback. Carry `w`, `k`, `n`, scores. New tests get `sc: null`. Rows no longer in the list are dropped.
4. **Classify every test** and flag each mismatch between its current layer and the rules:
   - **core:** exactly one test per goal (one spec name); for `.t0` / `@critical` specs, the one carrying the critical claim. More than one core test in a spec, or none for a goal, is a mismatch.
   - **extra:** the default (validation, errors, empty states, navigation, keyboard, URL state, secondary parts, split parts).
   - **other:** cosmetic (layout, geometry, style, paint), analytics (events, vendor calls, consent), unit (pure logic or payload), component (one component's attribute or DOM count), harness. A link destination or other user-visible outcome is never demoted.
   - Cross-check with the folder: `ui/<journey>/core/` holds core, `extra/` extra, `e2e/cosmetic/` cosmetic, `e2e/analytics/` analytics. A test in a folder that disagrees with its class is a mismatch too.
   - Judge by reading the test body and its helpers, never by title or script alone. Large corpus: one journey at a time. Spawn read-only analysts only after the Agent budget question (Best config / Safe 2 / Full / None), one journey each, disjoint.
5. **Report the diff before publishing**: counts per layer (before → after), new tests, removed tests, and each reclassification with its one-line reason. Max 5 examples per group inline; the full list goes in the artifact. Ask via AskUserQuestion which reclassifications to apply when any change core membership.
6. **Update the artifact** after the go: patch `DATA`, the per-layer `BASE` notes and the context counts in one script that asserts each replacement, grep the file for the new numbers, then publish to the same URL (Artifact `url` + `file_path`). Add a short dated entry to the history block (what was re-listed, how many reclassified). Unscored rows stay blank (`sc: null`); never inherit a sibling's score.
7. **Moving tests in the repo** (folders, tags, `contexts.json`) is out of scope: list the mismatches as the follow-up and stop. Start it only if I ask.

End with: counts per layer, number of reclassifications and unscored rows, the artifact link, and the one next action.
