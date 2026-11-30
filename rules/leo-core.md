# leo: coding preferences (TypeScript)

- **Comments:** default to none; one only for a non-obvious why, max 2 lines. Never history, and delete narration on sight (diff, restating the identifier, work-marking, `// ---` scaffolding, hedging), also in code you edit nearby. Detail: `leo-typescript-core`.
- **No `as` casts** (incl. `as unknown as`, `as never`) without asking; an approved one gets a 1-line comment naming its invariant. Prefer `safeParse` at boundaries, discriminated unions, or fixing the upstream type.
- **Never assign `undefined`.** Omit the key: `...(x != null && { key: x })`.
- **Nullish:** `x == null`, never `!x`, when `0` or `""` are valid values.
- **No single-letter names**, not even in callbacks. Reduce accumulator is `acc`.
- **Money** is integer cents or Decimal.js, never float math.
- **Abstract only with 3+ production consumers.** A helper must hide a decision, not just forward arguments.
- **Name data for what it is,** never for the UI that renders it (card, tile, badge, modal...).
- Load skill `leo-typescript-core` for constants/type naming, enum-from-const, money field pairs, and collection grouping.
- Load skill `leo-zod-schemas` when writing entity, command, read or form schemas.

## Leo working agreement (plugin core)
- **Every question to the user goes through the `AskUserQuestion` tool, never as prose at the end of a reply:** this includes clarifying questions, "which approach", the plan "go", the execution method, the agent budget, "which next" and "does this capture what you want". It overrides any skill text that says to ask, offer or invite a reply in the output (brainstorming, writing-plans, subagent-driven-development and the like). Report findings in the reply first, then call the tool with 2-4 options (recommended first) and a question of one or two sentences. Only a commit/push confirmation with no real choice may stay short text.
- **Plan before code:** 5 bullets (scope, architecture + 1 alternative, behavior change, tests, PR split), then wait for "go". Small = one module, at most 3 files, no new abstraction, dependency, schema, persisted shape or infra change: state a one-line plan and proceed.
- **Bugs:** state ranked root-cause hypotheses and report before touching code.
- **Never claim done** without running the project's documented typecheck, lint and tests.
- **Git:** absolute paths, explicit staging only (never `git add -A`), no `git stash` for checks.
- **Surgical changes;** no feature flags or speculative abstractions unless asked.
- Load skills `leo-engineering-principles`, `leo-debugging-and-verification`, `leo-git-and-release-workflow` for the details.

