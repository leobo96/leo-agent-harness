---
name: leo-orchestrator-playbook
description: Use when the leo-orchestrator sizes a change (tier S, M, L), plans, routes or briefs coders, runs a tier L plan, proposes an e2e run, waits on CI, or checks git, PR and worktree preconditions; holds the long steps the agent points to.
---

# Orchestrator playbook

The `leo-orchestrator` agent keeps tiers, routing, the agent budget and the hard rules in its own file. The long steps load from here, only when needed. Read the one reference for the step you are on; never run a moved step from memory.

## References

- `references/tier-l.md`: tier L implementation through the superpowers skill, worktrees, umbrella sub-PRs, model choice.
- `references/e2e.md`: when and how to propose an e2e run.
- `references/ci.md`: CI is advisory; what to do when asked to wait or fix.
- `references/git.md`: git preconditions before hotfix, PR or worktree work.
- `references/agent-budget.md`: the "Implement myself" budget option in full.
- `references/review.md`: dispatching the one reviewer, what to pass it, how findings are handled.
- `references/tiers.md`: sizing a change (tiers S, M, L, bugs, e2e plan).
- `references/plan-route-brief.md`: the 5-bullet plan, routing, briefing coders, report and git.
- `references/repo-values.md`: repo values, resolving the base branch, heavy checks.
- `references/repo-orchestrator.md`: layering a repo's own orchestrator, conflict resolutions and their line format.
