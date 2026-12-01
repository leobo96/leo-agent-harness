---
name: leo-engineering-principles
description: Use when planning or starting a feature or refactor, writing a plan or PR description, designing classes or layers, deciding whether to add an abstraction, dependency, flag or config option, or when a correction suggests a convention worth recording. The user's working agreement, OOP/architecture, simplicity and surgical-change rules.
---

# Engineering principles

Project rules override these wherever they conflict.

## Working agreement
- **State assumptions before implementing.** If the request is ambiguous, ask; never silently pick an interpretation.
- **State the definition of done before implementing.**
- **Features get tests** for the requested behavior and important edge cases.
- **Small fix or larger subsystem?** If a request could mean either, ask before building the larger one.
- **Be proactive: do the obvious next step instead of asking to be told.** Check CI, read the result, fix a red you own, run the back-port and clean up the worktree without waiting for "check" or "ship"; ask only for decisions that are the user's and for destructive or outward-facing actions (the gates are listed in `leo-agent-working-style` → Working with requests). The user stops you if wrong.
- **Ask every decision with AskUserQuestion, including "which next" at the end of a report and whenever you would otherwise stop and wait idle, never as a prose question:** the answer is then one click and nothing is lost in text.
- **Finish the whole planned pass before validating it.** Every manifest row is fixed, moved or deleted (none left "on purpose" or skipped as "judgment" without doing it or asking) and committed before any validation run; on "complete all, then check together", never validate or stop on a partial pass.
- **Apply a decided organization end to end.** Move the files, update manifests and contexts, and fix every reference now, instead of leaving a documented target or a "not applied" note; understand the intent and remove the frictions yourself (sequencing, a check running mid-edit, renames) rather than stopping to ask.

## Plan before code
This section moved to `references/authoring-and-conduct.md` (rules include: Plan before code, and its small-change exception, are defined in `leo-core`; Checkpoint ticket work in `.claude/handoff/<ticket>.md`; No feature flags, rollout gates or config toggles unless explicitly asked; Refactors don't change behavior; Refactors stay inside the modules the current PR or ticket touches; Group PRs of one change that can deploy together under one umbrella branch). Read it before working on this topic.

## Code style
- **Avoid** nested ternaries, clever one-liners, excessive chaining, premature abstraction.
- **Don't force functional style.** Pure functions for small stateless helpers and calculations.
- **Never put inline copy in components**; use the project's message/glossary files.

## Object-oriented design
- **Prefer OO for core domain concepts and stateful behavior**: model entities, value objects, services, repositories, adapters and policies as classes.
- **Small, single-responsibility classes; composition over inheritance.**
- **Interfaces/protocols** for polymorphism and dependency boundaries.
- **Inject dependencies through constructors**; no globals or singletons except explicit application-level wiring.
- **Short, intention-revealing methods**; extract private methods instead of nesting logic.
- **Don't turn class-based domain logic into utility functions** just to cut lines.

## Architecture
- **Domain logic is independent of HTTP, databases, frameworks and external services.**
- **Dependencies point inward**: delivery (HTTP, CLI, UI) and infrastructure (DB, external clients) depend on use-case code, which depends on the domain. The domain never imports delivery or infrastructure.
- **Follow the project's layer layout**; put new code in the layer that owns it and mirror the source structure in tests.

## Simplicity and scope
- **Check first** whether existing code, the stdlib, the platform or an installed dependency already solves it.
- **No new dependencies, wrapper classes, managers, config options or abstraction layers** unless they remove real duplication or improve a clear boundary.
- **Prefer small edits to existing files** over new files.
- **No speculative features, configurability or handling of impossible cases.**
- **Simplicity vs a clear domain boundary: pick the boundary** and explain the trade-off.
- **No new scripts, ratchets, impact graphs, quarantine tooling or v2 files unless explicitly asked:** they are code that goes stale; prefer a short rule in a skill or CLAUDE.md, config, an existing command or a one-off migration, and keep machine-local tools out of the repo. When a request is underspecified, propose the minimal option first and ask before building infrastructure.
- **When a fix needs a new dependency, say so before installing:** name, why, footprint, channel and the no-dependency alternative, then get buy-in. Never let it surface only in the diff.
- **Never delete a script because grep finds no caller:** hosting and CI configs live out of tree (`build:*`, `vercel-build`). Confirm with the developer first.
- **Log only what an operator would act on.** An expected, handled condition (a soft-fail lookup, a skipped no-op) gets no log line.
- **A condition an operator must act on logs at `warn`; one they would not act on logs nothing, never `info`.** An expected branch (a skipped no-op, a missing optional record) is not an event; a real anomaly that needs a human (data in a state it should never reach) is a `warn` with ids only.
- **Abstract as an object with one responsibility, never as a wrapper function.** A method that only renames, forwards to or chains ONE existing call is a wrapper whether or not some arguments are fixed literals: call it at the site and keep the chain minimal (about 3 calls). A chain repeated at 3+ production sites, or one that keeps growing, is a missing object (a value object or class that owns the concept), not a helper function. A static that fixes arguments is acceptable only when its body holds logic (null guard, cache, locale fallback, zone literal) or it has 3 or more production call sites and inlining would repeat the decision (format string, option set, rounding rule); otherwise inline it. Does not apply to static methods of static classes (DateFormat, NumberFormat and similar): the static methods are that object's API, so a one-call static there stays.

## Surgical changes
- **Change only what the request requires**, bug fixes included. If it would touch more files than the request implies, proceed only where needed and list the extra files in the report.
- **Don't reformat, rename, refactor or "improve" unrelated code.**
- **Match existing OOP style, naming and architecture.**
- **Remove only code made unused by your own change.**
- **Mention unrelated issues** instead of fixing them.
- **Don't modify generated files, vendored code, migrations or lockfiles** unless explicitly asked.
- **After implementing, simplify what you changed** for clarity, preserving behavior exactly.
- **Before a risky refactor, commit a test that pins the current behavior and passes on the old code, then refactor with it unchanged.** Boundary maths, stored keys and byte-identical output are risky; a copy whose pinned behavior differs from the shared version stays.

## Conduct
- **Exploratory questions ("what could/how would/what if") get a chat answer**, no files or commits.
- **Never change a stated requirement without consent**; if blocked, ask with real options.
- **Name defects you notice in WIP edits**; never bury them.
- **Be proactive on the next obvious step of an agreed task** (check the deploy or CI, run the dry run, continue the pipeline, when the Orchestrator section sets a Release branch, verify a merged promotion's deploy and resolve its error-monitoring issues); never end a turn asking the user to say "promote merged" or "ship". Stop only for destructive or outward-facing actions not already authorized, and ask through the question tool, never prose, whenever a decision is the user's.
- **Take odd wording literally:** an instruction that looks like a typo (an odd branch pair) is a question to confirm through the question tool, never silently reinterpreted or skipped.
- **Bulk tracker changes (moves, restructures in the `Tracker`):** restate the exact filter (cycle, status, parent state, project) and show a dry-run table of every issue and its destination; write nothing until the user approves the table.

## References
- `references/change-safety-and-refactoring.md`: scoped cleanups, copy-rename scope, not softening signals, async-gate evidence, refactor plan/step workflow, AST codemods.
- `references/authoring-and-conduct.md`: conduct detail, plan and PR authoring, doc/convention hygiene.
- `references/forwarder-sweep.md`: the reviewer's mandatory forwarder sweep over added or moved functions.

## Learnings capture
- **Never proactively suggest `check-learnings`**; run it only when asked by name.
- **When a rule is added in a session about another task, ask via AskUserQuestion whether to fold it into that task's PR**, since the rule edit lands uncommitted in the repo copy and otherwise ships separately or gets forgotten.

Repo-specific defaults (module imports, schema nullability, spec location) live in the repo's conventions skill (the Orchestrator `Conventions skill` key).
