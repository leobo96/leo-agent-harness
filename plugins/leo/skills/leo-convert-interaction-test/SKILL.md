---
name: leo-convert-interaction-test
description: Use when converting one test file from interaction assertions (toHaveBeenCalledWith) to result assertions: classifies each call assertion, keeps wire payloads and absence guards, deletes observability, converts internal collaborators.
disable-model-invocation: true
argument-hint: <path to the test file>
---

# Convert interaction assertions

Convert this test file from interaction assertions to result assertions: $ARGUMENTS

This is mandatory for UI tests. In non-UI tests (backend, packages) a `toHaveBeenCalledWith` is acceptable when it makes sense: convert only where a natural result assertion exists, otherwise leave it.

## Steps

1. Read the test. Classify each `toHaveBeenCalledWith`:
   - **third-party wire payload**: KEEP
   - **guard proving absence** (`not.toHaveBeenCalled`): KEEP
   - **observability** (logger, metrics, tracing): DELETE
   - **internal collaborator**: CONVERT
2. For each CONVERT, find what the unit returns. If nothing observable, build a filtering fake of the repository it calls: a class implementing the repository interface over an in-memory array with the real filter logic, in the repo's shared fakes folder (find it with `rg -l "implements I.*Repository" --glob "*fake*"`; create `__tests__/fakes/` next to the module tests if none exists). Never `as unknown as`.
3. Rewrite the assertion against the returned value or the fake's final state.
4. Run the file. It must still fail when the behavior breaks: comment out the production line it covers and confirm a red test, then restore it.
5. Run the repo's typecheck and lint (the `Typecheck command` (root run per `Typecheck policy`; with `pre-push hook`, filtered to the touched packages) and `Lint command`), then commit that module's conversions with explicit paths.
