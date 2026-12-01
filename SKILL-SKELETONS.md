# Skill skeletons

Every skill is one of three kinds. Pick the skeleton, keep `SKILL.md` to about 100 lines, and put long or conditional material in `references/` (one level deep).

## Frontmatter (all kinds)
- `name`: matches the folder.
- `description`: "Use when ..." with the situations that should load it. Never a summary of the body.
- `argument-hint`: whenever the body uses `$ARGUMENTS`. `$ARGUMENTS` is only substituted in `SKILL.md`, so keep every section that uses it there.
- `disable-model-invocation: true`: for anything typed by the user that has side effects (delete, merge, deploy, scaffold, push).
- `allowed-tools` only pre-approves tools; it never restricts them. To keep an audit from editing, use `disallowed-tools: Edit Write NotebookEdit`, which removes those tools while the skill is active (Bash stays, so shell writes are not blocked). A hard read-only run is an agent's `tools:` list (see `agents/leo-reviewer.md`).

## 1. Rules (always-apply conventions)
```
# <Topic>
One-line scope.
- **Rule.** Why, in one clause. How to check it.
...
## Deeper references
- `references/<topic>.md`: when to read it.
```
Examples: `leo-typescript-core`, `leo-zod-schemas`, `leo-ddd-fcis`.

## 2. Procedure (do X, in order)
```
# <Task>
Preconditions and consent boundary.
## Guard rails
## 1. <step> ... N. <step>   (stop conditions inline)
## Report   (the exact output format)
```
Steps stay in `SKILL.md` when they are read linearly; a long or conditional step becomes a heading plus a pointer to `references/<step>.md`, with the step number kept. Examples: `leo-px-ship`, `leo-fix-ci`.

## 3. Audit (read-only report)
```
# <What is audited>
Scope and inputs.
## Checks   (numbered, each with its evidence)
## Report   (format, severities)
```
An audit says "report only" in its body and never edits. Examples: `leo-conventions-review`, `leo-frontend-diff-audit`.
