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
- **A temp worktree is set up in the creating command:** `git worktree add <path> <ref>`, then the repo's install (`Package manager`, offline, frozen lockfile) in it and copy `.turbo/config.json`, before any commit or push. The pre-push hook runs the root `Typecheck command`, which fails with TS2307 in a bare worktree.
- **Be proactive: do the obvious next step instead of asking to be told.** Check CI, read the result, fix a red you own, run the back-port and clean up the worktree without waiting for "check" or "ship"; ask only for decisions that are the user's and for destructive or outward-facing actions. The user stops you if wrong.
- **Ask every decision with AskUserQuestion, including "which next" at the end of a report and whenever you would otherwise stop and wait idle, never as a prose question:** the answer is then one click and nothing is lost in text.
- **Keep every AskUserQuestion question to one or two sentences (about 30 words), with no context dump or findings list:** put the detail in the short option descriptions and report the evidence in the normal reply before asking, so the question is readable at a glance.
- **Finish the whole planned pass before validating it.** Every manifest row is fixed, moved or deleted (none left "on purpose" or skipped as "judgment" without doing it or asking) and committed before any validation run; on "complete all, then check together", never validate or stop on a partial pass.
- **Apply a decided organization end to end.** Move the files, update manifests and contexts, and fix every reference now, instead of leaving a documented target or a "not applied" note; understand the intent and remove the frictions yourself (sequencing, a check running mid-edit, renames) rather than stopping to ask.

## Plan before code
- **Give a 5-bullet plan, then wait for "go"**: scope (which modules), architecture choice plus 1 alternative, whether behavior changes, tests to add, PR split. No code until the user says go. Small = one module, at most 3 files, no new abstraction, dependency, schema, persisted shape or infra change: state a one-line plan and proceed.
- **Checkpoint ticket work in `.claude/handoff/<ticket>.md`** in the primary repo (never a worktree that cleanup deletes): done so far, open PRs/branches/worktrees, open design questions, an exact next-step kickoff prompt. Update after each PR.
- **No feature flags, rollout gates or config toggles unless explicitly asked.** Default to YAGNI; ship the change directly.
- **Refactors don't change behavior**; tests pass before and after. A worthwhile behavior change is proposed separately, never committed inside the refactor.
- **Refactors stay inside the modules the current PR or ticket touches.** No codebase-wide extension unless asked.
- **Group PRs of one change that can deploy together under one umbrella branch**: sub-PRs squash into it and it ships to the Base branch once (open the umbrella PR when its first sub-PR lands, GitHub refuses one with no commits); split into separate ships only where a deploy gate sits between them (a migration or backfill that must run on a non-prod environment and prod first), and label gated PRs `HOLD` naming the gate. One umbrella per deployable unit when work spans several PRs; skip the umbrella when the unit is a single PR. **Test every adjacent pair of planned PRs when you write the plan's PR split:** does B need A deployed to prod, a migration or backfill at 0 left, or a soak window first? Only a yes justifies a separate ship, and you name that gate next to the split. No gate means the same umbrella (stacked sub-PRs, e.g. an additive read path plus the engine change that feeds it). Never default to one PR per step.
- **Treat a decision as go.** When the user answers a plan question with a decision ("fold dead code", "keep texts"), start; no extra "say go" step. Ask once, at the plan, only for real decisions, and keep progress reports to results and the next action.
- **Ask for the "go" with AskUserQuestion, never by waiting for a typed word:** end a plan or handoff that needs approval with the tool (go, change, stop), so the answer is one click.
- **Save specs to `.docs/spec/` (committed) and plans to `.docs/plans-local/` (gitignored), never `docs/superpowers/`:** specs are worth reviewing in the PR, plans are scratch; this overrides the superpowers default path.
- **Before implementing a ticket, search for overlapping work:** `gh pr list --base <Base branch> --state all --search <keyword>` and open PRs; duplicate work has conflicted at ship time. Report hits before coding (Plannix: `leo-px-preflight` runs the checks).
- **A triage or audit with 2+ code fixes becomes one umbrella PR into the Base branch, one sub-PR per root cause**, even when one fix already shipped as a standalone PR: plan the rest with leo-plan-fixes / leo-umbrella-fixes, never loose per-issue PRs.
- **An umbrella always has real sub-PRs, one per step, each opened into the umbrella branch with its own description:** never fold steps in as plain commits; the umbrella description describes the whole work and lists the sub-PRs, so each step is reviewable alone.

## Code style
- **Avoid** nested ternaries, clever one-liners, excessive chaining, premature abstraction.
- **Comment non-obvious business rules** concisely; don't narrate obvious code.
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
- **Internal workspace packages expose files through `exports` subpaths, never a root barrel**: tests and dev servers do not tree-shake, so a barrel loads every re-export (~15s cold measured). Use pattern exports with one string target per condition (no array fallbacks) and one extension per folder; ban the root with Biome `noRestrictedImports`. Published libraries keep one root barrel and `sideEffects: false`.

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
- **Abstract as an object with one responsibility, never as a wrapper function.** A method that only renames, forwards to or chains ONE existing call is a wrapper whether or not some arguments are fixed literals: call it at the site and keep the chain minimal (about 3 calls). A chain that repeats or grows is a missing object (a value object or class that owns the concept), not a helper function. A static that fixes arguments is acceptable only when its body holds logic (null guard, cache, locale fallback, zone literal) or it has 3 or more production call sites and inlining would repeat the decision (format string, option set, rounding rule); otherwise inline it. Does not apply to static methods of static classes (DateFormat, NumberFormat and similar): the static methods are that object's API, so a one-call static there stays.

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
- **The user's decisions go through the question tool** (options, recommended first), not prose.
- **Name defects you notice in WIP edits**; never bury them.
- **Be proactive on the next obvious step of an agreed task** (check the deploy or CI, run the dry run, continue the pipeline, when the Orchestrator section sets a Release branch, verify a merged promotion's deploy and resolve its error-monitoring issues); never end a turn asking the user to say "promote merged" or "ship". Stop only for destructive or outward-facing actions not already authorized, and ask through the question tool, never prose, whenever a decision is the user's.
- **Take odd wording literally:** an instruction that looks like a typo (an odd branch pair) is a question to confirm through the question tool, never silently reinterpreted or skipped.
- **Bulk tracker changes (moves, restructures in the `Tracker`):** restate the exact filter (cycle, status, parent state, project) and show a dry-run table of every issue and its destination; write nothing until the user approves the table.

## References
- `references/change-safety-and-refactoring.md`: scoped cleanups, copy-rename scope, not softening signals, async-gate evidence, refactor plan/step workflow, AST codemods.
- `references/authoring-and-conduct.md`: conduct detail, plan and PR authoring, doc/convention hygiene.

## Learnings capture
- **Never proactively suggest `check-learnings`**; run it only when asked by name.
- **Offer `/guidelines-opportunity` instead**, in one line at the end of the turn, when a correction looks like a convention a future PR could break the same way (most often a refactor asked for after a PR is open). Skip one-off preferences and anything the linter or type-checker already enforces.
- **When a rule is added in a session about another task, ask via AskUserQuestion whether to fold it into that task's PR**, since the rule edit lands uncommitted in the repo copy and otherwise ships separately or gets forgotten.

Repo-specific defaults (module imports, schema nullability, spec location) live in the repo's conventions skill (the Orchestrator `Conventions skill` key).
