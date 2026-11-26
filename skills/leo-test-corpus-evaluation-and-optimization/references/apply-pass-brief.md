# Apply-pass brief (one journey: re-bucket, split, trim, fix, unit moves)

Copy this brief and fill every `{{...}}`. Grep the filled text for a leftover `{{` or `LIST` before dispatch. A `<...>` is a format description and stays. Agent: the frontend coder on sonnet, one per journey, with disjoint files. A separate coder owns the context manifest.

The residual pass in step 4 uses the same brief, with only the rows still below target and the scorer's current reason.

---

Load `{{conventions skill}}`, `leo-testing` and `leo-coder-workflow` first.

- **Worktree:** `{{worktree}}` (branch `{{branch}}`). Other coders work on other journeys in parallel.
- **What you may touch:**
  - This journey's specs: `{{spec root}}/ui/<journey>/**`, plus the cosmetic and analytics files listed as yours.
  - `{{shared helpers dir}}`, only to ADD helpers.
  - Never the context manifest, the generator or `turbo.json`. Report new and deleted files instead.
- **No git writes** `{{unless the plan says commit}}`. No Playwright, dev servers or e2e tasks. No installs.

**Input:** `{{manifest path}}`. It is the decided target per test, from the read pass. Each row has:
- `spec`, `title`, `target`: one of core | extra | cosmetic | analytics | unit | component | harness.
- `verdict`: one of KEEP | SPLIT | TRIM | MOVE, with `parts` as `{title, asserts, cls}`, plus `drop` and `why`.
- `left`: the reasons each test is below 10.

The journey may have changed since: locate a test by spec path and title, then by the nearest title in the same spec. When unsure, read the test. If it cannot be found, or was already changed as described, skip it and say so.

**Do, per row:**
1. **Move to the target class.**
   - core to extra: append to `ui/<journey>/extra/<same name>.spec.ts`, creating it if needed.
   - Into core: `core/<name>.spec.ts`. Critical tests go to a `.t0` file; non-critical ones to a non-`.t0` file.
   - cosmetic: `{{spec root}}/cosmetic/<name>.spec.ts`.
   - Keep `describe` wrappers, so full titles do not change.
   - A goal keeps exactly one core test. Never empty a goal's core: keep its best test and report it.
   - Delete a spec file that ends up empty.
2. **SPLIT:** one test per claim.
   - Each part goes straight into the file of its class.
   - Shared setup goes in a `beforeEach` or a helper. When the setup is reused across files, it goes in `{{shared helpers dir}}/<spec-name>.ts`, one module per spec name. Specs never import each other.
   - Each title states the single outcome in the user's verb.
   - A chained walk splits into one test per step when each step has a setup shortcut (a mock, a seed). Otherwise keep one test and name the step that cannot be reached directly.
3. **TRIM:** drop the named incidental assertion only when another test asserts it (name that test). Otherwise it becomes its own test.
4. **Quality fixes** for the reasons in `left` (`leo-testing` "Writing a 10/10 UI test"):
   - Add a visible end state after the result lands.
   - Use `exact: true` on glossary copy, and role or accessible-name locators.
   - Use named timeouts from `{{timeouts module}}`, or a one-line why.
   - Use a source-checked comment on a positional pick that has to stay.
   - Make the title match what the test asserts.
   - Fix only what you can verify by reading the source. List any assertion you inferred and did not run.
5. **MOVE to unit:**
   - Write the vitest test beside the pure function, red-first: break the source value, record the failure line, then restore it.
   - Then delete the Playwright claim.
   - With no seam, leave the test and list it.
6. **MOVE to component or harness:** new component tests are not allowed. Leave the test in place (component claims wait in cosmetic) and list it.
7. **Critical tests:** `.t0`/`@critical` tests may be split or moved under the product owner's delegation (Plannix commit text: "PO delegation (Leo)"). `@critical` stays on the test carrying the critical claim. Its split parts are classified on their merits.

**Never:**
- Weaken or drop a claim that nothing else asserts.
- Change a payload assertion's contract.
- Change product code `{{unless approved: list}}`.
- Invent a mock or heading you cannot verify from the code.

**Checks, once at the end:**
- `pnpm exec biome check --write {{touched files}}`.
- The filtered type check `{{typecheck command, filtered to the web package}}`.
- If the check is red only in files you do not own, say which files, re-run once, and do not fix them.
- Run any unit tests you added.

**Report.** Write it to `{{report file, unique to you}}` AND return it, in under 300 words:
- A status line.
- Counts per verdict, and core/extra/cosmetic before and after.
- One line per row: `spec | old title -> new titles | class per part | action`.
- Files created and deleted.
- Skipped rows and the reason for each.
- Assertions inferred but not run.
- Checks run.
- Risks, for example a split that depends on item order.
