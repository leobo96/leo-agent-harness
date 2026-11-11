# Test traps: false greens, invocation, harness

## False greens and verification
- **A `toContain` is a false RED when a sibling path already emits the value.** For a text or markdown output change, ask "what OTHER path could satisfy this string?" and anchor on a substring unique to the changed branch (a label plus value junction). Confirm the assertion fails under the branch's own empty/fallback state.
- **Removing a validity gate (`disabled={!isValid}` to always clickable): decide empirically.** Write a pre-edit `toBeEnabled` assertion in the pristine state and run it. It FAILS: the gate was live, an error-surfacing test is mandatory (message text, or `aria-invalid` for fields that hide their message). It PASSES: the gate was dead, a no-test commit is justified, with the passing run as proof. Never decide from reading the schema (prefilled story data, loading guards and `z.string()` accepting `""` all flip the answer).
- **A "no behavior change" refactor is verified through the downstream/integration suite**, not only the changed package's unit tests and type-check (a dropped field or wrong default is shape-compatible). Ideally regenerate golden fixtures and expect a byte-identical diff. A change to a shared contract type runs the related tests of EVERY consuming package (a filtered test run per consumer, one after another, through the repo's heavy-run wrapper if it has one, e.g. `pnpm agent-check test --filter <package>`), including runtime shape assertions that type-check cannot see.
- **Judge API-client test runs (Bruno/Postman style) by assertion outcome, not HTTP status.** A 409 can be a designed pass (`oneOf([200, 409])` for re-runnable smoke). Count entries whose test result is `fail`; transport errors (DNS) are their own bucket.

## UI specs
- **Before porting a misplaced e2e test down to a unit test, read the existing tests.** The contract is often already covered: delete the duplicate instead of re-porting. Stateful interactions and shell wiring from seeded progress stay in Playwright with a rationale comment. Push back on an audit that over-counts.
- **A new required form field breaks every existing e2e spec that submits the form.** The submit never fires and the failure shows up as a null payload or a locator that never appears. Type-check cannot see it and PR Checks run no UI specs, so nothing flags it before the post-push run. When a field becomes required, grep the whole e2e tree (submit button copy, overlay URL param, shared page objects), add the fill (preferably in the shared page object), and run the affected specs (`leo-coder-workflow-v2` → UI specs). An edit form opens empty when the mock row has the field `null`, so edit specs need it too.
- **`userEvent.clear` does not clear number-format inputs.** Click, then `{Control>}a{/Control}{Backspace}`. Touch-then-clear is needed before `aria-invalid` flushes.
- **Clearing a number field short-circuits an array-level `.refine`.** The per-element parse fails first. To test the refine, enter a valid-but-refine-failing value (e.g. `0` where `>0` is required).
- **A spec tagged `@quarantine` is skipped** by the UI config everywhere except the nightly quarantine job. A run of only quarantined tests reports 0 tests, not a pass.

## Running tests
- Commands and the forbidden-runs list: `leo-coder-workflow-v2` → Checks.
- **Run vitest through `pnpm -C <package dir> exec vitest …`.** Path aliases resolve relative to the package root; from another cwd every file fails with "Cannot find package" on files you never touched. Don't diagnose that as a real failure.
- **Vitest always runs in run mode** (`vitest run` or `vitest related --run`). Watch mode never exits.
- **Before trusting a local UI result from a worktree, check who owns the port.** `reuseExistingServer: true` silently reuses a dev server from another checkout, so the test exercises stale code. Check `lsof -i :<port>` and that the listener's cwd is this tree; kill it by PID and rerun.
