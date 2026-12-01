---
name: leo-typescript-core
description: Use when writing or reviewing TypeScript that writes comments, declares constants, enum-like unions, zod enums, money fields, or groups/tallies collections. The user's naming and typing conventions beyond the always-loaded core.
---

# TypeScript core conventions

## Comments
- **Zero by default.** A comment earns its slot only when a competent reader is confused without it: a non-obvious why that a clearer name, smaller function or extracted constant can't carry. Author reasoning belongs in the PR or commit.
- **Zero in every file type** (YAML, shell, git hooks), not only TypeScript: before reporting, grep the diff for added comment lines and remove them; documentation goes in a skill or reference.
- **Hard limit: 2 lines**, for `//`, `/* */` and JSDoc alike. A longer explanation goes to a doc, with a one-line pointer at the call site.
- **Justified `<=2`-line cases:** a why that can't be named; an invariant, workaround or bug ref that must travel with the code (`// keep before X: Z depends on the side effect`); an intentional anti-pattern a reviewer would "fix".
- **A non-obvious side effect earns one comment with the why** (the single exception to zero by default).
- **An approved `as` cast carries a one-line comment naming the runtime invariant that makes it safe.**
- **Delete on sight, including in code you only edit nearby:**
  - diff narration (`// add null check`)
  - identifier restatement (`// fetch the user` over `fetchUser()`)
  - work-marking (`// new`, `// updated to handle X`)
  - fake section scaffolding (`// --- validation ---`)
  - defensive hedging (`// in case this fires twice`)
- **No history**: no "previously/formerly/used to", phase tags, "scheduled for deletion". One exception: a one-line reference when the historical fact is the reason a live constraint exists and it names that constraint (`// Old clients still send camelCase; accept both until v3 sunsets.`). Delete history comments you meet.
- **Design rationale states the constraint, never the alternatives.** Keep a spacing/token/markup rule a reviewer would otherwise break (`// 8px under the checkbox that reveals it, so the amount reads as belonging to it`). Never: comparisons to rejected options, the mock or artifact it was ported from, or a walkthrough of the JSX anatomy below.
- **Before writing a comment ask "does it have a reason to change?"; if yes, skip it.** Rationale, current state and numbers go stale (a workaround or invariant that must travel with the code is the justified case above). A documentation need goes into a skill or skill-reference, never a comment.

## Naming data
- **Name a constant, API/wire field, glossary entry or locale key for what the data IS, never for the UI that renders it.** `coverage_explainers`, not `coverage_cards`; `disclaimer_text`, not `tooltip_copy`; `is_recommended`, not `show_badge`.
- **Banned in such a name:** `card`, `tile`, `badge`, `modal`, `sheet`, `tooltip`, `banner`, `chip`, `row`, `column`, `page`, `screen`, and any other component or layout noun. The locale key mirrors the constant's path, so it is covered too.
- Why: a second surface showing the same value makes the name a lie, and **renaming a shipped wire field is a migration**.
- **Prefer a long name that reads like a sentence over a short one that needs a comment.** Code is read far more than written: `friendRefundedAfterGrant` beats `refunded`, `donorEmailAtGrantTime` beats `email`; abbreviate only the universal (`id`, `url`, loop index).
- **Name a lookup that can return nothing `find<Thing>`, never `maybe<Thing>` or `maybeGet<Thing>`.** `findBillingOutcomes` reads as a lookup that may come back empty, with no hedge word in the name.

## Constants and types
- **Value constants are camelCase** (`disabilityScopes`, `wealthTypeToCoverageType`); the derived type is PascalCase singular.
- **ALL_CAPS is for numbers only**: thresholds, limits, counts, and objects whose values are all numbers (`MAX_RETRIES`, `LIQUIDITY_SHARE_GREEN_RANGE`). Lists and taxonomies stay camelCase even when closed or feeding `z.enum`.
- **Enum types come from the const array**, never `z.infer`: `export type X = (typeof xs)[number]`. Inline `z.enum([...])` means extract `const xs = [...] as const` first. `z.infer` stays for `z.object` and discriminated unions.
- **Inline single-use `z.enum` schemas.** Keep a named schema only at 2+ consumers.
- **A list used by more than one app lives in the shared constants package**, next to its guard `isXType(value: unknown): value is XType`. Consumers call the guard instead of re-writing `xs.some(...)`.
- **Enum-like const arrays and the types derived from them live in the module's constants file, never in the entity or handler that first uses them.** One home per list, so a second consumer imports it instead of redeclaring or reaching into the entity.

## Money
- A field shown in two currencies is two sibling keys, `xxx` + `xxx_in_display_currency`, never a `{ original, display }` wrapper.
- The pair applies only to fields the customer typed in a source currency. Totals, aggregates and engine-derived figures carry `xxx_in_display_currency` only; assigning one computed number to both keys is the smell.
- Annotate monetary schema fields `.describe("in <currency>")`.
- If the client picks the display currency, the cache key includes it. When the producer owns the choice (it emits `display_currency` itself), the key stays currency-free.

## Nullish
- `x == null` when `0` or `""` are valid; a falsy check treats `0` as missing.
- Conditional spread to omit an absent key, never `key: x ?? undefined` (nor `key: undefined`, nor `cond ? x : undefined`): `...(x != null && { key: x })`. An omitted key and a key set to `undefined` are different objects: the latter serialises into payloads, blanks a default on spread-merge, and defeats `in` checks.
- Most common case: a nullable read -> form `defaultValues` hydrate mapper. Absent stays absent so react-hook-form treats the field as untouched. Applies equally to command payloads, projections and test fixtures. Exception: an interface that requires the key present-and-`undefined` (name the reason in a comment).
- **A function returns `null`, never `undefined`, for "nothing" (not found, not seeded, nothing decided).** `undefined` is the absence of a value, not a result: a `T | null` return makes the empty case explicit and keeps `return undefined` out of the code.

## Collections
- **Map over object accumulators:** group, tally or index with `reduce` into a `Map` (`items.reduce((acc, item) => acc.set(key, (acc.get(key) ?? 0) + value), new Map())`, or `new Map(items.map(...))` over `Object.fromEntries`); an object only for a record with fixed known keys or an external API shape.
- **Declarative loops:** `reduce`, `filter`, `map`, `flatMap` (and `Object.entries(...)`, `new Map(...)`) over `for...of`, `for...in`, index loops and `forEach`; `for...of` only for `await`, an early exit, or pure side effects (call statements that build no value); a classic `for` when declarative code is impossible (retry, stepping, lookahead); never `for...of` over `Array.from({ length })`. No single-letter counters.
- **No `forEach`; keep side effects out of loops:** build values with `reduce`/`map`/`flatMap`/`Object.fromEntries`/`new Map(...)`; collect effects as data (a list of writes, calls or `expect`ed values) and run them together once (`await Promise.all(items.map(...))`, one batch call, one assertion on the whole array); an irreducible per-item effect (aggregate mutator, DOM, observer) is a `for...of` of call statements.

## Refactoring
- Abstract only with 3+ production call sites (a test importing it doesn't count).
- A helper hides a decision. Inline one whose body is no longer than its signature or that only wraps one call or forwards arguments into a constructor, library or value-object method (no `daysFrom` over `Instant.plusDays`).
- Before threading a new parameter through a call chain, check whether an existing container object already carries it.
- **Separate a function body into paragraphs with one blank line:** a guard or control-flow statement, a multi-line statement, a change of kind (declarations, calls, return) each get air, so the steps read at a glance; same-kind one-liners stay together.
- **Never destructure a function's or handler's input parameter** (`const { recipientPlan } = input`, `({ a, b }: Input)`); read `input.recipientPlan`, so every field names the object it comes from.

- **Lookup maps keyed by a union use `satisfies Record<Union, V>`,** so a new member fails the build. **Type a nested element by indexing its parent** (`Snapshot["films"][number]`), not with a parallel type that can drift.
- **A doc comment may exceed 2 lines only when it documents an external contract the code depends on** (a site's markup, a title format a regex parses) and lives with the code that changes with it.
- **Extracting something shared means grepping for and replacing every occurrence** in the same change.

## References
- **Typing traps and safe edits** (`references/typing-and-safe-edits.md`): `Extract` over a generic key collapses to an intersection; explicit, fail-closed lists over computed complements; YAGNI on provider-neutral types; no blind literal replace across files.
- **Monorepo `tsc` speed** (`references/tsc-build-performance.md`): flatten sub-barrels, never package roots; per-symbol exports; no project references.

