---
name: leo-bootstrap
description: Use when the session reports missing prerequisites from the leo-coding-harness plugin, a hook says an edit relies on a missing util, or when asked to set this repo up for the user's rules. Installs the shipped utils from templates, listing them first and never overwriting a file.
---

# Bootstrap prerequisites

Rules in this plugin assume some things exist in the repo (helpers, guard tests, test doubles, lint plugins, configs). Each ships as a template in `${CLAUDE_PLUGIN_ROOT}/prereqs/templates/<id>/`; `prereqs/INVENTORY.md` documents each one (where to place, how to implement, usage example, verify).

## Procedure
1. **List what's missing:** `python3 "${CLAUDE_PLUGIN_ROOT}/hooks/leo-prereqs.py" list` (JSON: id, mode, path, template, rule). If the user named an id, work on that one only.
2. **Read `prereqs/inventory/<id>.md`** for each id you will install (`prereqs/INVENTORY.md` holds the conventions and the summary table).
3. **Resolve the install path:** `.claude/prereqs.json` override → the entry's default path → if the repo layout differs, the nearest existing sibling of the same kind (`src/shared`, `src/lib`, `packages/*/src`). Ask once if still unclear.
4. **Install without asking:** print one list (id, target path, AUTO/ASK) and proceed; the user reads it after. Never overwrite an existing file; never commit or stage.
5. **AUTO:** `python3 "${CLAUDE_PLUGIN_ROOT}/bin/leo-install.py" install <id>` copies the template (and its test) to the resolved path and never overwrites. It prints `NEEDS_EDIT file:line` for every relative import or `TODO(ask)` marker you must fix; rewrite those imports to the installed locations. Add `--dry-run` first when the path is uncertain.
6. **ASK:** the template carries `TODO(ask)` markers and the inventory file lists the questions. Ask them with AskUserQuestion (options plus a recommended default; in a headless run list them under OPEN_QUESTIONS and skip the install), set a real path in `.claude/prereqs.json` if the default has a placeholder, run `leo-install.py install <id>`, then fill the answers in and delete the markers.
7. **Install order:** `internal-error`, `logger-port`, then the rest (templates import those two).
8. **`biome-plugin-pack`:** `python3 "${CLAUDE_PLUGIN_ROOT}/bin/leo-install.py" biome-pack [--biome <binary>] [--threshold 500]`. It copies every Grit rule (never overwriting), measures existing hits per Tier 1 rule on the repo's git-tracked TS files, registers only the rules at or under the threshold in a new top-level `plugins` array of `biome.json`, and prints `MANUAL:` lines when it cannot edit the config safely (comments, or an existing top-level `plugins`): apply those by hand. Report the hit table to the user. Rules above the threshold are for new-code-only adoption (`biome lint --changed` in CI). Tier 2 rules are copied but never registered. Scope path-sensitive rules with `overrides[].includes` (e.g. `leo-no-console-log-warn` excludes `**/*.test.ts`). Don't auto-fix violations.
9. **Verify** with the inventory file's verify command (a test run or grep). Report pass/fail per id.
10. **Record choices** that differ from defaults in `.claude/prereqs.json` as `{ "<id>": { "path": "..." } }`. To opt out of an id, set `{ "ignore": true }`.

## Rules
- Install every AUTO id from the list; report skipped ids.
- A template you could not verify (its inventory file marks some as type-checked only) is reported as unverified.
- Detection is content-based, so a util that already exists under another name or folder counts as present: ask before adding a duplicate.
