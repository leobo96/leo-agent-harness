---
name: leo-frontend-diff-audit
description: Use when auditing the current branch's frontend diff for convention conformance, design-system reuse and component extraction; an optional path argument scopes it.
argument-hint: [path]
disallowed-tools: Edit Write NotebookEdit
---

# Frontend diff audit

Three passes over the branch diff: **conform** (violations of the skills' rules), **reuse** (hand-rolled UI that an existing design-system primitive covers), **extract** (a repeated pattern worth a component).

Scope: `$ARGUMENTS` if given, else every changed frontend file vs the base branch. `BASE` = the PR base if one is open (`gh pr view --json baseRefName`), else the repo default branch.

## Step 0: Scope

```bash
git rev-parse --abbrev-ref HEAD && git status --short
git diff origin/$BASE...HEAD --name-status
```

Empty diff: say so and stop. Read the skills that match the changed files (`${CLAUDE_PLUGIN_ROOT}/skills/` (any phase folder): `leo-react-components`, `leo-react-query-and-forms`, `leo-storybook-and-i18n`, `leo-nextjs`, `leo-testing`, `leo-ux-principles`, `leo-typescript-core`) or the repo's `.agents/skills/` copies if present. Read them fresh; never audit from memory.

## Step 1: Conventions pass

Grep the added lines for candidates, then open each file to confirm. A `+`-line hit is a candidate, not a verdict; context and removed lines are never violations.

```bash
git diff origin/$BASE...HEAD -- '*.tsx' | grep -nE '^\+.*<(table|thead|tbody|select|input )'      # raw markup
git diff origin/$BASE...HEAD -- '*.tsx' | grep -nE '^\+.*<(Card|Link|Button|Typography|Alert)[^>]*className'  # className on design-system parts
git diff origin/$BASE...HEAD -- '*.tsx' | grep -nE '^\+.*toLocale'                              # raw formatters
git diff origin/$BASE...HEAD -- '*.tsx' | grep -nE '^\+.*border-(t|b)\b'                        # hand-rolled dividers
git diff origin/$BASE...HEAD -- '*.tsx' | grep -nE '^\+.*<ul|<li'                               # raw lists
git diff origin/$BASE...HEAD -- '*.tsx' | grep -vE '^\+\s*(//|\*)' | grep -nE '^\+.*[→←]'       # arrow glyphs in copy
```

## Step 2: Moved files (move or rename PRs)

A move is supposed to be mechanical, so any semantic hunk is suspect. A JSX conditional that loses its braces (`{cond ? (…) : null}` to `cond ? (…) : null`) is legal JSX text and renders verbatim, and `tsc`, esbuild and the linter all pass it.

```bash
git diff origin/$BASE...HEAD -M40% --name-status --diff-filter=R | while read -r st old new; do
  case "$new" in *.ts|*.tsx) ;; *) continue;; esac
  d=$(git show "origin/$BASE:$old" | diff - "$new" | grep -E '^[<>]' \
      | grep -vE '^[<>] *(import |} from |export \* from|  [A-Za-z_{}*, ]+,?$)')
  [ -n "$d" ] && { echo "=== $new"; echo "  (from $old)"; echo "$d"; }
done
```

Every remaining hunk must be an intended change (import rewrite, injected seam, rename, a11y fix). Read anything else.

## Step 3: Reuse pass

Find the design-system package (`rg -l "Typography|NumberText" --glob "**/components/**" -g "!node_modules" | head`) and list its components. Swap hand-rolled constructs for primitives that match on behavior, not name: lists and dividers, tables, number display, form fields, debounce hooks.

## Step 4: Extraction pass

Only two things justify a new component: Storybook-worthy states, or a loosely coupled reusable UX pattern (props in, no section knowledge). Reject a thin wrapper `<div className>` with variant props and no states; width and gap that vary on every use are the tell. Accept when the sites are identical modulo data and the component carries an invariant that call sites keep breaking. Build it locally in the module; promote to the design system only when a second unrelated domain needs it. A new component needs a story; behavior beyond rendering is covered by a unit test or a UI spec, not a new component test.

## Step 5: Verify

Run the repo's typecheck and lint (the `Typecheck command` (root run per `Typecheck policy`; with `pre-push hook`, filtered to the touched packages) and `Lint command`) and the tests of each touched package. Fix a red test; never weaken the assertion. For a real bug, add the failing test first and prove it fails on the broken version, then fix.

## Step 6: Report

Format:

- Group by pass: conform, reuse, extract.
- One line per finding on what is wrong, one on the fix, with `path/file.tsx:123`.
- Mark each **fixed** or **report-only**.

Group by pass: `path/file.tsx:123`, one line on what is wrong, one on the fix. Mark **fixed** or **report-only**. Code that merely moved in this diff predates the branch; do not refactor it without asking. Name considered-and-rejected extractions with the reason. Zero violations is a valid result.

Common mistakes: auditing from memory; flagging a grep hit without opening the file; treating a `tsc`-clean move as verified; staging with a blanket `git add` (it sweeps in screenshot and test-attachment artifacts).
