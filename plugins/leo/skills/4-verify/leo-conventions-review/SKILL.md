---
name: leo-conventions-review
description: Use when about to open or update a PR, or asked to review the current diff or branch against CLAUDE.md conventions, including a frontend diff audit for design-system reuse and component extraction (optional path argument scopes it).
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

1. Determine diff scope: prefer `git diff origin/<Base branch>...HEAD` (or the PR's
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

The seven conventions and their grep patterns live in `references/reviewer-areas.md` § Conventions, shared with the `leo-reviewer` agent. Read that section before step 3; do not work from memory.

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

## Also covers
- **Frontend diff audit:** When auditing the branch's frontend diff for reuse and extraction: read `references/frontend-diff-audit.md`.
