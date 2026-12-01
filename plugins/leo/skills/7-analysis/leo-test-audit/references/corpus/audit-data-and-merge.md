# Audit data, merge algorithm and publish checks

## Files kept in the scratchpad
| File | Content |
|---|---|
| `list-<N>.json` | Playwright `--list --reporter=json` output for iteration N (all projects in scope) |
| `rescore<N>/files-<i>.txt`, `out-<i>.jsonl` | reader chunks and their appended JSON lines, one folder per pass, numbered chronologically |
| `data-final<N>.json` | the merged `DATA` object after iteration N |
| `stats<N>.json` | per layer: `[rows, scored, at 10, mean, rows with C2 < 2]` |
| `<journey>.json` manifests | apply-pass input, built from the latest data |

## Row schema (`DATA[layer][]`)
| Key | Meaning |
|---|---|
| `t` | full title, describe path joined by ` > ` |
| `n` | multiplicity: listed runs sharing this row; the page sums it for tab counts. Never overwrite. |
| `s` | spec path under the e2e root, no `.spec.ts` |
| `j` | journey (from `ui/<journey>/`), empty for flat folders |
| `sc` | score 0-10, `null` = unscored (rendered blank) |
| `w` | goal text shown in the Goal column (for non-core layers, the reason for the layer) |
| `c` | `[C1, C2, C3, C4, C5]` or `null` |
| `x` | why the test is not at 10 (the reader's `left`) |
| `k` | C4 sites before and after a fix `[a, b]`, or `null` |

Layers: `core`, `extra`, `cosmetic`, `analytics`, `unit`, `component`, `harness`. A layer is decided by the folder the spec sits in (`/core/`, `/extra/`, the top folder for flat suites). Unit, component and harness rows are labels on tests that stay in Playwright until moved.

## Merge algorithm (run once per iteration)
1. **Relist.** Rows come from the fresh list, never from the previous data. Walk the suites, and skip file-level suite titles when building `t`.
2. **Index the scores.** Read every `out-*.jsonl` of every pass in chronological order:
   - Parse-check each line. Count the bad lines and report them.
   - Store each score under the key `(path, full title)`, so a later pass overrides an earlier one.
   - Keep a second index under `(stem, normalised leaf title)` per layer, for the fallback.
   - Collect template rows (titles containing `${`, or `<...>` placeholders) per spec, in chronological order.
3. **Match each listed test:**
   1. Exact `(path, full title)`.
   2. Fallback `(stem, normalised leaf)`, inside the same layer only. Core and extra specs share names after re-bucketing.
   3. A template of that spec, searched **newest first**: turn `${...}` into `.+` and match the whole leaf.
4. **Carry over** `w` and `k` from the old row with the same key. Set `n` from the list (1 per listed run).
5. **Unmatched rows** get `sc: null`. They go into the next rescore chunk. Never fill them from a sibling's score.
6. **Drop stale rows.** Any row not in the list disappears, unit, component and harness labels included.
7. **Stats.** Per layer: rows, scored, at 10, mean, and rows with C2 < 2. Write `stats<N>.json`.
8. **Next manifests.** Rows below target (C2 first), grouped by journey, carrying the reader's current `left`.

## Publish checks
- **One patch script:**
  - Replace `const DATA = {...};` and each per-layer note.
  - Each replacement asserts that its pattern matched.
  - Write the file, then read it back and grep for the new totals.
- **Publish only after the grep passes.** A failed patch followed by a publish ships the old page.
- **Bump the change history** inside the page. Collapse old rounds into one "History of changes" block.
- **Check the tab counts after publishing.** Each must equal its layer's row count weighted by `n`. A huge number means `n` was overwritten.
- **Context view:** list the contexts from the manifest by name, with their spec and test counts, so a reader can see which context runs which layer.
