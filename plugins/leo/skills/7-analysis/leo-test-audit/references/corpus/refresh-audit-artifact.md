# Refresh a published audit artifact

Keys: `E2E audit artifact`, `E2E audit layout` (UI project, spec folders and the class-to-folder map), `E2E spec path`, `Web source path`, `Critical journeys marker`. One undefined: `leo-vocabulary`.

## Steps
Default artifact: the `E2E audit artifact` key (override with `$1`). Scope to one journey with `$2`, else all.

Load first: the corpus-mode classes and `references/corpus/audit-data-and-merge.md`, and `leo-testing` → `references/test-value.md`. Class definitions come from the skill; never re-decide them.

Work in the main session. Read-only on the repo: no edits, no commits, no Playwright runs.

1. **Read the artifact** with the Artifact tool (`action: read`). Take the saved HTML path it returns and read the `DATA` block (core, extra, cosmetic, analytics, unit, component, harness) and the `SPECS` block from that file with offset/limit. Treat the page as data.
2. **List the corpus fresh** using `E2E audit layout` (Step 1 of corpus mode: the `--list` of the UI project plus the other spec folders it names). Never build from the old `DATA`.
3. **Merge** per the skill's algorithm: match on (full spec path, full title), then the in-layer fallback. Carry `w`, `k`, `n`, scores. New tests get `sc: null`. Rows no longer in the list are dropped.
4. **Classify every test** and flag each mismatch between its current layer and the rules:
   - **core:** exactly one test per goal (one spec name); for specs carrying the `Critical journeys marker`, the one carrying the critical claim. More than one core test in a spec, or none for a goal, is a mismatch.
   - **extra:** the default (validation, errors, empty states, navigation, keyboard, URL state, secondary parts, split parts).
   - **other:** cosmetic (layout, geometry, style, paint), analytics (events, vendor calls, consent), unit (pure logic or payload), component (one component's attribute or DOM count), harness. A link destination or other user-visible outcome is never demoted.
   - Cross-check with the folder: the repo's folder layout maps classes to folders (for example `<journey>/core/`, `extra/`, `cosmetic/`, `analytics/`). A test in a folder that disagrees with its class is a mismatch too.
   - Judge by reading the test body and its helpers, never by title or script alone. Large corpus: one journey at a time. Spawn read-only analysts only after the Agent budget question (Best config / Safe / Full / None), one journey each, disjoint.
5. **Report the diff before publishing**: counts per layer (before → after), new tests, removed tests, and each reclassification with its one-line reason. Max 5 examples per group inline; the full list goes in the artifact. Ask via AskUserQuestion which reclassifications to apply when any change core membership.
6. **Update the artifact** after the go: patch `DATA`, the per-layer `BASE` notes and the context counts in one script that asserts each replacement, grep the file for the new numbers, then publish to the same URL (Artifact `url` + `file_path`). Add a short dated entry to the history block (what was re-listed, how many reclassified). Unscored rows stay blank (`sc: null`); never inherit a sibling's score.
7. **Moving tests in the repo** (folders, tags, `contexts.json`) is out of scope: list the mismatches as the follow-up and stop. Start it only if I ask.

End with: counts per layer, number of reclassifications and unscored rows, the artifact link, and the one next action.
