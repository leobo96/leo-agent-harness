# leo: coding preferences (TypeScript)

- **Comments:** none by default; one only for a non-obvious why, max 2 lines. Never history; delete narration on sight, also in code you edit nearby. Detail: `leo-typescript-core`.
- **No `as` casts** (incl. `as unknown as`, `as never`) without asking; an approved one gets a 1-line comment naming its invariant. Prefer `safeParse` at boundaries, discriminated unions, or fixing the upstream type.
- **Never assign `undefined`.** Omit the key: `...(x != null && { key: x })`.
- **Nullish:** `x == null`, never `!x`, when `0` or `""` are valid values.
- **No single-letter names**, not even in callbacks. Reduce accumulator is `acc`.
- **Money** is integer cents or Decimal.js, never float math.
- **Abstract only with 3+ production consumers.** A helper must hide a decision, not just forward arguments.
- **Name data for what it is,** never for the UI that renders it.
- Skills: `leo-typescript-core` (constants, enums, money fields, grouping), `leo-zod-schemas` (entity, command, read, form schemas).

## Leo working agreement (plugin core)
- **Questions go through `AskUserQuestion`**, never prose, overriding skill text that asks in the output: report first, then 2-4 options, recommended first. Only a commit/push confirmation with no choice may stay text.
- **Plan before code:** 5 bullets (scope, architecture + 1 alternative, behavior change, tests, PR split), then wait for "go". Small = one module, at most 3 files, no new abstraction, dependency, schema, persisted shape or infra change, no backend logic or handler change: one-line plan, proceed.
- **Bugs:** ranked root-cause hypotheses and a report before touching code.
- **Never claim done** without the project's documented typecheck, lint and tests, at the scope `Typecheck policy` allows.
- **Git:** absolute paths, explicit staging only, no `git stash` for checks.
- **Surgical changes;** no feature flags or speculative abstractions unless asked.
- **Personal config stays out of team repos** (skills, hooks, scripts) unless asked; the team's own plugin is fine.
- **Worktrees** under `<repo root>/.claude/worktrees/<name>`, never a sibling folder. "auq" means AskUserQuestion.
- **Concepts, not products:** skills name repo concepts (`Base branch`, `Tracker`...). One the repo's CLAUDE.md does not define goes through `leo-vocabulary`; never guess a tool.
