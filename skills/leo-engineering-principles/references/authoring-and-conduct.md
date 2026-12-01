# Authoring plans, PRs and docs; conduct

## Conduct
- **Exploratory questions get chat answers.** "What could / how would / what if / is it common" is discussion: no files, no commits. Imperative phrasing ("write a report", "add a section", "commit this") is an artifact request. When unsure, ask whether to capture it or keep it in chat. Reset the assumption each turn; earlier artifact requests in the session are not standing permission.
- **Never change a stated requirement without consent**, including one the user picked in a question-tool answer. If it looks blocked, awkward or architecturally wrong, stop before editing and put the concrete obstacle to the user with real options (including "do it anyway, here is the cost"). A one-line "I'll do X instead" buried in a summary is not consent. "A plain function can't call a hook" usually means convert it, not relocate the work.
- **Decisions that are the user's go through the question tool**, not prose or an OPEN_QUESTIONS list in the reply: product calls, signal-softening go-aheads, PR scope/order, plan forks. Batch up to 4 per call, recommended option first, trade-off in each description. Facts you can verify yourself are not decisions: check them.
- **Surface defects in the user's WIP edit; never bury them.** A bug a green typecheck and linter will not catch (a discarded return from an immutable method, a handler returning `void` that wipes a query cache) is named in the reply with its failure mode. Out of this turn's scope: offer a separate fix. Inside code the turn already rewrites: fix it as part of the rewrite. "Don't soften signals" guards deliberate guards; it is no licence for silence.
- **Resolve an ambiguous "the file/command" from git tracking state before acting.** With 2+ candidates run `git status --porcelain <dir>` and name the file back; "not committed" points at the untracked one, and a wrong guess costs an edit-revert cycle.
- **Chat replies open with a TL;DR (the outcome), then detail under themed headings, not chronology.** Skip headings when there is one theme; keep deviations and still-outstanding items in their own sections.
- **After a user correction mid-design, act on it and put the next decision to the user.** Call the advisor before the design crystallizes and before done, not after every correction; the user is the better oracle.

## Plans
- **Plan opens with a `## Summary`**: bullets, at most 2 sentences total, what changes and how it is validated.
- **Every plan section that touches code carries a fenced preview**: before/after for edits, the body or key shape for new files; one canonical example per repeated pattern.
- **A plan that follows an approved spec links it** in one line and does not restate its goal, rationale or data tables. New information (which pattern a task mirrors, exact signatures, commands) still belongs in the plan.
- **Approving a spec is standing consent to write its plan** as its own file, no re-ask. Starting implementation from the plan is still a separate gate. Requested spec changes cancel the consent until the revised spec is approved.
- **Never reference local-only or gitignored plan files** in PR descriptions or commit messages; the link 404s. Summarize inline.
- **Never commit spec, plan or design docs to git,** and skip the "commit the design doc" step of brainstorming/writing-plans flows: plans are working scratch, not history.

## PRs
- **Refresh the PR description after each logical chunk**: rewrite it (don't append) so it reflects all current commits and any scope shift: per-chunk summary, a Verification checklist with the latest typecheck/hygiene state, a Commits list (hash plus one-liner).
- **Never write a parent or series issue key in a PR title, body or branch name.** Any issue key is a link; tracker automation acts on it, and a parent moving state cascades to all its sub-issues. Name only the issue the PR closes; refer to a parent in words or by URL inside a code span. After marking ready, spot-check the parent's status.

## Docs and conventions
- **When a convention becomes lint-enforced, delete its prose** from the guideline docs in the same PR. The failing check is the teaching; the prose is only context cost. Prefer a clean delete over a "now also enforced" pointer.
- **Settle the information architecture on one exemplar before mass-generating a docs set.** Ask first: who is the primary reader (human or agent) and what job do they open it for (ramp-up on a subsystem, look-up, front-to-back onboarding, LLM feed)? Build one page in the chosen structure, get buy-in, then fan out. A request to restructure the whole set means stop generating and re-lock the structure. Mirrored audience trees (product vs engineering) are usually a smell.
- **Durable docs open with a short engineer-facing part (file, change, risk table, build order), then a separate agent-context part.** One split doc beats one written for agent completeness.

## Plan before code (moved from SKILL.md)

- **Plan before code, and its small-change exception, are defined in `leo-core`.** This skill adds the rules below.
- **Checkpoint ticket work in `.claude/handoff/<ticket>.md`** in the primary repo (never a worktree that cleanup deletes): done so far, open PRs/branches/worktrees, open design questions, an exact next-step kickoff prompt. Update after each PR.
- **No feature flags, rollout gates or config toggles unless explicitly asked.** Default to YAGNI; ship the change directly.
- **Refactors don't change behavior**; tests pass before and after. A worthwhile behavior change is proposed separately, never committed inside the refactor.
- **Refactors stay inside the modules the current PR or ticket touches.** No codebase-wide extension unless asked.
- **Group PRs of one change that can deploy together under one umbrella branch**: sub-PRs squash into it and it ships to the Base branch once (open the umbrella PR when its first sub-PR lands, GitHub refuses one with no commits); split into separate ships only where a deploy gate sits between them (a migration or backfill that must run on a non-prod environment and prod first), and label gated PRs `HOLD` naming the gate. One umbrella per deployable unit when work spans several PRs; skip the umbrella when the unit is a single PR. **Test every adjacent pair of planned PRs when you write the plan's PR split:** does B need A deployed to prod, a migration or backfill at 0 left, or a soak window first? Only a yes justifies a separate ship, and you name that gate next to the split. No gate means the same umbrella (stacked sub-PRs, e.g. an additive read path plus the engine change that feeds it). Never default to one PR per step.
- **Treat a decision as go.** When the user answers a plan question with a decision ("fold dead code", "keep texts"), start; no extra "say go" step. Ask once, at the plan, only for real decisions, and keep progress reports to results and the next action.
- **Save specs and plans to `.docs/plans-local/` (gitignored), never `docs/superpowers/` and never committed:** they are scratch; this overrides the superpowers default path.
- **Before implementing a ticket, search for overlapping work:** `gh pr list --base <Base branch> --state all --search <keyword>` and open PRs; duplicate work has conflicted at ship time. Report hits before coding (Plannix: `leo-px-preflight` runs the checks).
- **A triage or audit with 2+ code fixes becomes one umbrella PR into the Base branch, one sub-PR per root cause**, even when one fix already shipped as a standalone PR: plan the rest with leo-plan-fixes / leo-umbrella-fixes, never loose per-issue PRs.
- **An umbrella always has real sub-PRs, one per step, each opened into the umbrella branch with its own description:** never fold steps in as plain commits; the umbrella description describes the whole work and lists the sub-PRs, so each step is reviewable alone.
