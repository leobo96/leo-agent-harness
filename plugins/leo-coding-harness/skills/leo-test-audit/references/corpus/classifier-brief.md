# Classifier brief (reclassify into core / extra / other; read-only)

Use this brief when only the class must be re-judged, for example after outside changes or a rebase. For a fresh corpus, use the read pass brief listed in the `corpus-mode` reference (read pass, step 2), which classifies in the same read. Agent: `general-purpose` on sonnet. Fill every `{{...}}`, and grep for a leftover `{{` or `LIST` before dispatch. A `<...>` is a format description and stays.

---

You classify Playwright tests **by reading them**. No scripts, no edits, no Playwright.

- **Worktree (read-only):** `{{worktree}}`.
- **Your files:** `{{chunk file}}`.
- **How to read:** read every spec in full, in chunks of about 400 lines; never only the start and end. Open the helpers when a claim depends on them.

**Classes (decided with the product owner; do not re-decide):**
- **core:** the main happy path of ONE user goal, the single test whose failure means the goal is broken for a real user.
  - A goal is a spec name, and it has exactly ONE core test across the whole repo (`leo-testing` → `references/layers-and-e2e.md`).
  - For `.t0`/`@critical` specs, the core test is the one carrying the critical claim.
  - Do not propose a core test for a spec whose goal already has a core test in `{{spec root}}/ui/<journey>/core/`. Check by spec name before proposing.
- **extra (default):** validation, error and empty states, navigation, keyboard, URL state, display preferences, secondary parts of a goal, one claim of a split.
- **cosmetic:** layout, geometry, computed style, paint, skeleton timing, DOM position, and markup checks waiting for visual regression.
- **analytics:** events and vendor calls leaving the app.
- **unit:** the whole claim is pure logic, a payload or a count that vitest can assert once extracted.
- **component:** the whole claim is one component's attribute, label, field state or DOM count.
- An attribute that IS the user-visible outcome (a link's destination) is not demoted.

**Output:**
- For each `test()`, append one JSON line to `{{output file}}`:
  `{"s":"<path under e2e root without .spec.ts>","t":"<exact title incl. describe path joined by ' > '>","now":"core|extra|cosmetic|analytics","cls":"<class>","why":"<one short clause; empty when cls equals now>"}`
- Loops: one row per generated title when the items are literal, else the template.
- Your row count per spec equals its `test()` count.

**Final reply:**
- Counts per class, and how many differ from `now`.
- Goals whose spec has no core test.
- Whether you opened the helpers.
- Any spec you could not read in full.
