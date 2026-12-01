# Authoring plans, PRs and docs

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

## Plan before code

- **Plan before code, and its small-change exception, are defined in `leo-core`.** This skill adds the rules below.
- **Checkpoint ticket work in `.claude/handoff/<ticket>.md`** in the primary repo (never a worktree that cleanup deletes): done so far, open PRs/branches/worktrees, open design questions, an exact next-step kickoff prompt. Update after each PR.
- **No feature flags, rollout gates or config toggles unless explicitly asked.** Default to YAGNI; ship the change directly.
- **Refactors don't change behavior**; tests pass before and after. A worthwhile behavior change is proposed separately, never committed inside the refactor.
- **Refactors stay inside the modules the current PR or ticket touches.** No codebase-wide extension unless asked.
- **PR split and umbrellas:** follow `leo-stored-shape-migration` (the adjacent-pair deploy-gate test, label gated PRs `HOLD` naming the gate, one umbrella per deployable unit, never one PR per step by default).
- **Treat a decision as go.** When the user answers a plan question with a decision ("fold dead code", "keep texts"), start; no extra "say go" step. Ask once, at the plan, only for real decisions, and keep progress reports to results and the next action.
- **Save specs and plans to the `Plans folder` (gitignored), never `docs/superpowers/` and never committed:** they are scratch; this overrides the superpowers default path.
- **Before implementing a ticket, search for overlapping work:** `gh pr list --base <Base branch> --state all --search <keyword>` and open PRs; duplicate work has conflicted at ship time. Report hits before coding.
- **A triage or audit with 2+ code fixes** is one umbrella (`leo-stored-shape-migration`): plan the rest with `leo-plan-fixes`.
