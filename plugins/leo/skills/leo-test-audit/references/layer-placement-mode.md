# Layer placement audit

Find checks that sit in a higher layer than they need, and move each to the lowest layer that can catch it. Read-only until the findings are agreed; the moves are separate PRs.

## Hierarchy (cheapest and earliest first)
1. **Code clean:** the bug cannot be written (delete the API, narrow the type, remove the option).
2. **Type checker:** a compile error (exhaustive maps, `never` defaults, strictness flags, branded types).
3. **Static analysis:** a lint rule or lint-plugin rule on the AST, scoped by file glob.
4. **Unit test:** runtime behavior of one function or module.
5. **Mocked e2e:** a user flow against faked network.
6. **Skills, rules, hooks, memory:** read by an LLM or grepped; weakest, advisory, only for what nothing below can see.

A check belongs in the lowest layer that can express it. Higher layers keep only what lower ones cannot see (layout in a real browser, behavior across modules, judgment).

## Inventory, one query per layer
- **Lint plugins:** list the plugin files, then count references to each in the lint config; zero is an orphan that never runs. For each, read the override `includes`: a rule scoped to one package does not cover the others.
- **Hooks and scripts:** list each grep or regex check; note its file scope.
- **Rules and skill text:** list each "never X" line; mark the ones that are a syntactic pattern.
- **Source-scanning tests:** test files that walk the file tree or `readFileSync` source and regex it (`rg -l 'readFileSync|readdirSync' --glob '*.test.*'`).
- **Runtime tests of type facts:** "every X has a Y" over a union, enum, const array or JSON keys; shape checks (`toHaveProperty`, `typeof`).
- **Type tests:** `expectTypeOf` or `@ts-expect-error` inside runtime test files.
- **Compiler flags per package:** which packages turn off `noUncheckedIndexedAccess`, `strict` or `verbatimModuleSyntax` that the root enables.
- **Mocked e2e:** specs whose assertions are classes, computed CSS, screenshots, validation text or pure mappings.

## Misplacement signals and the move
| Signal | Move to |
|---|---|
| Hook grep that a lint rule already covers | delete the hook check, after the scope check below |
| Hook or rule text that is a syntactic pattern | lint rule, scoped by glob |
| Source-scanning test (tree walk plus regex) | lint rule on the AST; keep a test only when it needs a fact across files |
| "Every X has a Y" runtime test | exhaustive typed map (`satisfies Record<Union, T>`, `never` default), derive the lists from the map |
| `expectTypeOf` or `@ts-expect-error` in a runtime test | a type-test file the type checker runs (so `typecheck` fails, not only the test runner) |
| Null or undefined guard tests | the strictness flag; count its errors per package first |
| E2E asserting classes, CSS or static copy | component or story test, or a lint rule |
| E2E asserting validation, formatting or a pure mapping | unit test |
| Lint plugin file never registered | register it (count hits first) or delete it |

## Method
1. **Verify scope before deleting a duplicate.** Open the override `includes` of the rule that supposedly covers the hook or test; a narrower scope means the old check is the only coverage elsewhere. Keep it, or widen the rule first.
2. **Count before you move.** For each new rule, list the files its glob selects (`git ls-files`, filtered) and run the linter on those only, never the whole repo. Raise the linter's max diagnostics: the default (20) truncates the count.
3. **Fixture first.** One bad and one good snippet per rule, in a scratch file inside the glob; delete them before committing. The rule fires on the bad one, stays silent on the good one and on a look-alike name.
4. **Existing hits:** fix them when few and mechanical (named constants, not a weaker value). When they are deliberate or the fix changes behavior, exclude those files by path in the override; the list only shrinks. Never lower severity: CI counts warnings as failures.
5. **Delete the old check last,** after the new one fires on the old offender. A test that was an allowlist loses its list with the test.
6. **Plugin message strings:** no escaped quotes inside the message; some engines mangle them. Rephrase.
7. **Split PRs:** duplicates and registration, new rules, one test-to-rule pilot, compiler tightening measurement. Two PRs editing the same hook file conflict; sequence them or leave the hook deletion for after the first merges.
8. **Measure a compiler flag per package before turning it on:** run the type checker with the flag overridden on the command line (`--noEmit --<flag> true -p <config>`), one package at a time, and count errors. A composite project rejects `--incremental false`; pass a throwaway build-info file instead. Enable it first in the packages with a few dozen errors, delete the override so the package inherits the root, and verify with the root type check at full force plus each package's tests.
10. **Count hits and read them before writing a rule from rule text.** Search the code for the pattern the text forbids. A rule whose hits are mostly legitimate (a fire-and-forget write that is not a form save, a calculator that is the sanctioned place for the formula, mocks) or whose test needs a judgment ("is this a save flow?") stays text; say so in the report instead of shipping a rule that needs exclusions to be quiet.
11. **A folder set aside for a kind of check is not misplaced.** Visual specs in a cosmetic or advisory folder asserting CSS are in their sanctioned layer, and when the app has no component-test layer there is nothing lower to move to; only the same assertion in a blocking journey is a finding.
9. **Type tests already in the type checker's include need no move:** `expectTypeOf` and `@ts-expect-error` in a test file that the package's tsconfig includes fail the type check already; check the include before proposing a separate type-test file.

## Report
Table: Now in, Check, Move to, Why. Then orphans and scope gaps, layers that are correct, and what was not verified. One question to the user for the next step.
