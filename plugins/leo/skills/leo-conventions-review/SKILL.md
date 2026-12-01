---
name: leo-conventions-review
description: Use when about to open/update a PR, or when asked to review the current diff/branch for CLAUDE.md convention violations before landing — checks re-exports, optional-vs-nullable, DAO/Overview shape drift, id prefixing, mapper placement, param redundancy, and exact test copy.
---

# Conventions Review

## Overview

Audits the current git diff against this repo's committed conventions
(`CLAUDE.md`, `.claude/rules/*.md`) and reports violations as `file:line` with
a suggested fix. This is a grep-and-read checklist, not a general code
reviewer — it only flags the specific rules below. For correctness bugs or
general quality, use `code-review` / `simplify` instead; run this alongside
or after those.

## When to use

- Before opening a PR, or before marking a draft PR ready.
- When asked to "review my diff", "check conventions", "audit the branch
  against CLAUDE.md".
- NOT for design/UX review, NOT for finding logic bugs — scope is
  convention-conformance only.

## Procedure

1. Determine diff scope: prefer `git diff origin/dev...HEAD` (or the PR's
   base) for a branch; `git diff` / `git diff --cached` for uncommitted work.
   If both are empty, say so and stop — do not invent findings.
2. Read the full text of `CLAUDE.md` and every file under `.claude/rules/`
   that has no `paths:` scoping, plus any scoped rule file whose `paths:`
   glob matches a changed file. Rules evolve — do not rely on the table
   below from memory instead of the live files.
3. For each convention in the Rule Table, grep the diff's added lines (`git
   diff ... | grep '^+'`) for the matching pattern, then open the real file
   at that line to confirm — a `+` line grep hit is a candidate, not a
   verdict. Diff context lines and removed lines are never violations.
4. Report every confirmed violation as `path/to/file.ts:123` with a one-line
   suggested fix. Group by convention. Zero violations is a valid, expected
   result — say so plainly, don't pad with stylistic nitpicks outside the
   table.

## Rule table

| Convention | What to grep for in `+` lines | Confirm by reading | Suggested-fix shape |
|---|---|---|---|
| No re-exports | `export \{.*\} from` (barrel), or a symbol imported then immediately re-exported | Is the module's own definition, or just relaying an import? | "Import directly from `<source>` at each call site; delete the re-export." |
| Optional over nullable (write side) | New Zod field: `.nullable()` on a command/form schema | Is this a write-boundary schema (command/form), not a read/query schema? | "Use `.optional()` — write schemas model absence as omitted, not present-null." Read/query schemas should do the reverse — flag a `.optional()` there too (see codestyle §Schemas). |
| Inline single-use mappers | A named, exported `map<X>To<Y>` / `to<Y>Dao` function with exactly one call site (`grep -rn` the export name repo-wide) | Confirm truly one consumer, not a test-only second caller | "Inline the mapping at its one call site; delete the named export." |
| `id` not `uuid` | New entity id field/param named `uuid`, `Uuid`, or bare `randomUUID()` without a domain prefix | Is this a new entity id (not an existing third-party/wire field genuinely called `uuid`)? | "Rename to `id` / `` `<prefix>_${randomUUID()}` `` per backend-guidelines § entity ids." |
| `Required<XDAO>` over row aliases | A new hand-written interface/type duplicating an existing `XDAO`'s fields (same field list, different name, e.g. `XRow`, `XRecord`) | Does a DAO for this entity already exist? Is the new type structurally a subset/superset of it? | "Replace with `Required<XDAO>` (or the relevant `Omit`/`Pick` off `XDAO`) instead of a hand-copied row type." Ties to the DAO/Overview pair convention — repo/command input types must derive from the DAO in the repo file, never a third hand-copied shape. |
| No redundant params when a container exists | A function call/signature passing 2+ individual fields that are all already properties of one object also in scope/available (`fn(container.a, container.b, ...)`) | Is the container object actually available at the call site, and are ALL passed fields sourced from it? | "Pass `container` (or the narrowed slice of it) instead of unpacking its fields into separate params." |
| Exact production copy in tests | A test assertion/fixture string (`toHaveTextContent`, `getByText`, snapshot literal) containing a straight apostrophe `'` where the real UI copy (locale file / component literal) uses a curly one `'`, or any other char mismatch vs the source string | Diff the test's literal against the actual copy source (locale JSON / component string) — not just eyeballing | "Match the source copy exactly, including the curly apostrophe (`'`), instead of a straight `'`." |

## Output format

```
## Conventions review — <diff scope>

### <Convention name> (N)
- `path/file.ts:123` — <one-line description>. Fix: <suggested fix>.

### <Convention name> (0)
No violations found.
```

If the diff is empty, report that instead of a findings list.

## Common mistakes

- Flagging a grep hit without opening the file — context lines, comments,
  and removed lines produce false positives.
- Treating a read-schema `.optional()` and a write-schema `.nullable()` as
  the same violation — they're opposite-direction misuses of the same pair
  of rules; name which direction is wrong.
- Calling a mapper "single-use" from a repo-wide grep that missed a test-only
  second caller — grep the export name, not just the diff.
- Padding the report with unrelated style opinions; this skill's scope is
  exactly the rule table above.

## References

- `references/reviewer-areas.md`: the per-area checklists (Backend, Copy, Secrets, E2E scoring, E2E coverage) that the `leo-reviewer` agent applies.
