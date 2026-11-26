# Read-pass brief (score, class and verdict; read-only)

Copy this brief and fill every `{{...}}`. Before dispatch, grep the filled text for a leftover `{{` or `LIST`. A `<...>` is a format description and stays. Agent: `general-purpose` on sonnet, one per chunk.

Mode A (step 2) asks for everything. Mode B (step 4 rescore) asks only for `c`, `sc` and `left`: drop the `cls` and `verdict` fields.

---

You score and classify Playwright tests **by reading them**. Never write or run a script, regex counter or parser to score; a scripted pass is rejected.

- **Worktree:** `{{worktree}}` (read-only). No edits, no CI, no Playwright, no git writes.
- **Your files:** `{{chunk file}}` (one spec path per line, under `{{e2e root}}`). Score every test in these files, and only these files.
- **If a listed path is missing:** locate the spec by its file stem with Glob under `{{e2e root}}` (it may have moved or been split). If nothing matches, skip it and say so.
- **How to read:**
  - Read each spec in full with the Read tool, in chunks of about 400 lines. Never judge a test from its title, or from the start and end of a file.
  - Open every helper, page object and fixture a test's outcome depends on (`{{shared helpers dir}}`, `{{fixtures dir}}`).
  - A test inside a `describe` with `test.use`/`beforeEach` counts the shared setup.

**Rubric (0-2 each, 10 max):**
- **C1 visible outcome:** asserts what the user sees. A URL is a 2 only when the destination is the claim. A request spy needs a visible outcome beside it.
- **C2 one real behavior:** one claim per test, and the title states it.
- **C3 hermetic:** every external is mocked; no real clock or network.
- **C4 deterministic:** no `.first()/.last()/.nth()` without a stated source-checked reason, no toPass/poll, no regex or retyped names, no CSS where a role fits, no bare or unexplained timeouts.
- **C5 right level:** not better at unit or component; geometry and layout belong in cosmetic.

**Calibration:**
- A timeout that is a named constant imported from `{{timeouts module}}` is explained and costs no C4 point. Only a bare number, or one with no stated why, costs. A local constant with a why-comment also costs nothing.
- A positional pick with a source-checked comment costs nothing.
- Tracking specs score on the event contract (exact name and properties, after a flush), not on a visible result.

**Classes (decided; do not re-decide):**
- **core:** the main happy path of ONE user goal (goal = spec name). At most one core test per goal; for `.t0`/`@critical` specs, it is the test carrying the critical claim.
- **extra (default):** edge cases and UX around a goal.
- **cosmetic:** layout, geometry, computed style, paint, skeleton timing, DOM position.
- **analytics:** events and vendor calls leaving the app.
- **unit:** pure logic, a payload or a count that vitest can assert once extracted.
- **component:** one component's attribute, label, field state or DOM count.
- **harness:** tests of the test harness.
- An attribute that IS the user-visible outcome (a link's destination) is not demoted. Default to extra when unsure.

**C2 verdict (Mode A):**
- `KEEP`: one claim. Quote it.
- `SPLIT`: list each part as `{title, asserts, cls}`, with titles in the user's verb.
- `TRIM`: name the incidental assertion to drop, and which other test already asserts it.
- `MOVE`: the whole claim belongs to another class.
- Also give `setupCost` (how many times a long walk would be repeated) and `scoreAfter`.

**Output:**
- After each spec, append one JSON line per `test()` to `{{output file}}`:
  `{"s":"<path under e2e root without .spec.ts>","t":"<exact title, describe path joined by ' > '>","c":[C1,C2,C3,C4,C5],"sc":<sum>,"left":"<what keeps it below 10, empty if 10, under 140 chars; start with 'C2:' when C2 < 2>","cls":"<class>","verdict":{...}}`
- **Loops:**
  - Literal items: one row per generated title.
  - Otherwise: one row with the loop's title template, written exactly as in the code (for example `${name} opens`).
- Your row count per spec must equal its `test()` count. Count every `test(` and every loop once.

**Final reply (one paragraph):**
- Tests scored, how many are at 10, and rows per spec versus `test()` count.
- Whether you opened the helpers for every spec.
- Any spec you could not read in full.
