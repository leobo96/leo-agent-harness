# Step 8: document in the tracker

Moved out of `SKILL.md` to keep the always-read body short; step numbers and cross-references are unchanged.

Every shipped PR ends up as a tracker issue inside a project. Runs only after a successful merge (a step-5 stop skips it). Use the repo's `Tracker` (the Linear MCP when it is Linear; the Linear mechanics in `leo-create-linear-issue`, `references/updating-issues.md`); resolve every team, status and project ID with the list tools, never guess one. Project naming, status and labels come from the repo's tracker conventions. A tracker failure never undoes the merge: `❌ tracker ... (<reason>)`.

### 8a. Is the PR part of multi-PR work?

Multi-PR when ANY holds:
- it is an umbrella sub-PR (base is an umbrella branch — see guard rails), or the umbrella itself;
- its title/body carries a series marker (`PR 2/4`, `part 2 of 4`, `(n/N)`) or links sibling PRs
  of the same series.

The **series name** is the umbrella PR's title, else the shared title prefix of the siblings.

**Multi-PR work: issue granularity follows the series' project.** Resolve the project first
(8c multi-PR rules: an existing series issue's project, else the series-name match, else the ask):
- Project is the repo's bug-backlog project → **one issue per PR**, each in that project. An umbrella gets
  no issue of its own; its ship only moves the sub-PRs' issues (8d).
- Any other project → **one issue for the whole series**. With an umbrella, 8b runs keyed on the
  umbrella PR (its branch/body/number), never the sub-PR. Without one, the series issue is the
  one linking any sibling PR. Each PR's ship finds or creates that issue and just attaches its
  own PR link. Never create a per-PR issue.

### 8b. Find or create the issue

Multi-PR work outside the repo's bug-backlog project: steps 1–2 check the umbrella PR and every sibling,
not just the shipped PR (8a).

1. Branch name (`headRefName`) or PR body contains an issue ID (`ABC-123`) → `get_issue`; that's it.
2. Else search: `list_issues` with the PR number and title keywords; an issue already linking this
   PR URL is it.
3. Else create it (ship's consent covers this, no ask) following
   `leo-create-linear-issue`: in the repo's `Issue language`, TL;DR + two-part body (engineer part =
   `file → change → risk` table from the PR diff; agent part = root cause, fix,
   verification from the PR body), the repo's tracker team, assignee `me`, one Type label, PR in `links`.
   Never reference `.claude/plans/` paths — inline instead.
   If the PR follows up a feature that has its own tracker issue, file it as a sub-issue of that issue and inherit its project instead of asking which project.

Then attach the PR link(s) (shipped PR + back-port commit when step 7 produced one) if missing.

### 8c. Put it in a project

Skip when the issue already has a project.

- **Multi-PR** → `list_projects` with the series name. Found → set it on the issue (no ask: the
  series already decided it). Not found → `AskUserQuestion` proposing a new project: name per
  conventions, the repo's tracker team, status `In Progress` (work has started), lead `me`, description =
  outcome + list of the series' PRs. Options: create it (Recommended) / pick an existing one /
  leave unattached. Create only on an explicit yes, then set it on the issue.
- **Single PR** → `list_projects` (active statuses: Backlog, Planned, In Progress) and rank by fit
  against the PR title, touched paths and the issue's area. `AskUserQuestion` with the top ≤3
  candidates (best first, one-line why each) plus `Chores` (the catch-all project for CI, tooling and
  housekeeping PRs; suggest it instead of "leave unattached", and rank it first for such PRs). Never create a project
  for a single PR, and never attach to a guess without the answer.

### 8d. Status

- Base `<base>` → move the issue to `the repo's `Status after base merge`` (`list_issue_statuses` to confirm it
  exists for the team, then `save_issue`). Status missing → `❌ tracker <ID> not moved (no
  the repo's `Status after base merge` state)`; never invent a different status.
- Umbrella sub-PR → leave the status alone; the umbrella's ship moves it.
- Series PR without an umbrella, outside the repo's bug-backlog project → move the shared issue only when this
  PR's marker is the last one (`n/N` with n = N). Otherwise, or with no marker, leave it alone:
  `⏸ tracker <ID> not moved (series PR n/N, not the last)`.
- Shipping the umbrella itself → move the umbrella's issue; under the repo's bug-backlog project, move every
  issue in that project that links one of the umbrella's merged sub-PRs instead.
- Base `<integ>` → leave the status alone.
- **Partial step of an issue** (the issue stays open after this PR, e.g. tags added now, wiring
  later) → the issue key stays out of the branch name, PR title and PR body: the tracker's GitHub link
  moves the issue to In Progress when the PR opens and to the repo's `Status after base merge` when it merges, whatever
  this skill does. Attach the PR through `links` only, with the title `#<n> <what>`. After the merge,
  `get_issue` and, if it was moved anyway, set it back to its earlier status
  (`⏸ tracker <ID> kept in <status> (partial PR #<n>)`). Only the PR that finishes the issue carries the key.

