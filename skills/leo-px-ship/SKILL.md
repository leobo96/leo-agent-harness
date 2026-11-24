---
name: leo-px-ship
description: Use when asked to "ship", "ship it" or "merge and clean up" a PR (also /leo-px-ship): opens the PR against staging if none exists, runs the local gates, squash-merges, cleans up branch and worktree, back-ports staging to dev, opens the draft promotion PR and documents the work in Linear.
---

Ship a **feature** PR end to end. `$ARGUMENTS` = the PR number (or nothing — then
infer it from the current branch, opening the PR first if the branch has none).

Invoking this skill **is** the merge consent; don't ask again. It is equally the
consent to commit + push + open the PR when none exists (step 1), to take a draft PR
out of draft (`gh pr ready` is part of the job), and to run the `staging`→`dev`
back-port when the base owes one (step 7), to open the staging→master promotion PR as
a draft when none is open (step 7b — never ready/merge it), to rebase and lease-push the
umbrella's other stacked sub-PRs after a sub-PR squash (step 6b), and to create or update the PR's
Linear issue and move it to `Released Staging` (step 8). Creating a Linear project or attaching
to an existing one is NOT covered — step 8 asks. Everything else stops and reports rather than guessing.

## Guard rails

- **Feature PRs only.** NEVER squash a long-lived branch pair — `dev`↔`staging` and
  `staging`→`master` use `--merge` (a real merge commit). If the PR's head is `dev`,
  `staging`, or `master`, STOP and say so.
- **Base is `staging` by default; `dev` only when told; never `master`.** `staging` owes
  the back-port in step 7 — run it, don't refuse the PR. An existing PR based on `dev`
  is retargeted to `staging` (`gh pr edit <n> --base staging`) unless the developer said
  to keep `dev`. `/hotfix-to-staging` *opens* staging PRs and hands landing back
  here explicitly; this skill is what carries merge consent for either base. A PR
  based on `master` STOPS: that promotion is a real merge, not a squash.
- **Umbrella sub-PRs ship into the umbrella.** A base that is not `staging`/`dev`/`master`
  but is itself the head of an open PR into `staging` is an umbrella branch: squash the
  sub-PR into it, never retarget it to `staging`. Skip the back-port (7) and promotion (7b)
  steps, because the umbrella owes them when it lands; step 8 documents the sub-PR (its own issue under `Zero Bug Backlog`, else the umbrella's — 8a) but
  leaves its status alone. Never delete the umbrella
  branch or its worktree in step 6. After the merge, tick the sub-PR in the umbrella PR body
  and rebase the umbrella's other stacked sub-PRs off the squash (step 6b).
  Shipping the umbrella itself is a normal `staging` ship.
- **PRs open as drafts** (`gh pr create --draft`) unless told otherwise.
- Absolute paths everywhere (`git -C /Users/leobo/Desktop/Repos/plannix`). Bash cwd
  reverts between calls — never trust an earlier `cd`.
- Never a bare force-push. The only history rewrites are step 4's rebase and step 6b's
  sub-PR rebases, each pushed with `--force-with-lease=<branch>:<expected-sha>`.
- Never `git add -A`, never `git stash`.
- Never read an exit code through a pipe or trailing `echo` — run the command bare
  and read the tool's own exit report.
- **Resolve the Sentry issues the shipped work fixes yourself (`resolvedInNextRelease`, reason = PR + Linear ID), never leave it as a `Next:` for the user:** the ship is consent, and a repeated prompt costs a turn.

## 1. Sweep every worktree

Work that ends in a merge touches the primary tree (the back-port) and the PR's own
worktree, so both must be clean — and a dirty *unrelated* worktree is worth naming
before it surprises a later step.

```bash
git -C /Users/leobo/Desktop/Repos/plannix worktree list
```

Then `git -C <each path> status --porcelain`.

- **Report every dirty tree** with its exact files.
- **STOP** only when the PR's own worktree is dirty (blocks cleanup in step 6). Name
  the blocking files and end the run. A dirty primary repo does NOT stop the run —
  step 7 back-ports from a temporary worktree instead.
- Other dirty worktrees are reported, not fatal — several are routinely dirty with
  unrelated WIP. Never stash to clear one.

## 2. No open PR yet? Commit + open one first

Only when `$ARGUMENTS` is empty AND the current branch has no open PR. If a PR number
was passed, skip to step 3 — never open a second PR for it.

The feature-PR guard rail applies here first: if the current branch IS `dev`,
`staging`, or `master`, STOP with `❌ on <branch> — commit feature work on its own
branch`. Never commit to a long-lived branch to manufacture a PR.

```bash
git -C /Users/leobo/Desktop/Repos/plannix status --porcelain
gh pr list --head "$(git -C /Users/leobo/Desktop/Repos/plannix branch --show-current)" --state open --json number
```

- **Dirty tree** → stage explicit paths (never `git add -A`, never `git stash`) and
  commit. Untracked files belonging to the change get staged too — they are the
  easiest work to lose in step 6. After committing, eyeball `git show --stat HEAD`.
- **Clean tree, unpushed commits** → push as-is.
- **Clean tree, nothing to push, no PR** → STOP: `❌ nothing to merge (no PR, no commits)`.

Base `staging` unless the developer said otherwise:

```bash
git -C /Users/leobo/Desktop/Repos/plannix push -u origin <branch>
gh pr create --draft --base staging --title "..." --body "..."
```

Body states root cause, the fix, and verification actually run. Reference the issue
key (`Fixes BACKENDV2-21N`) when the work closes a tracked issue. Add
`✅ opened #<n> "title" → <base> (draft)` to the report and continue.

It is NOT consent to invent scope: commit only what is already changed.

- **After opening a PR with non-trivial changes, run read-only reviewer subagents and apply their fixes before shipping;** never end a turn asking whether to review (trivial docs-only PRs skip).

## 3. Local gates

```bash
TURBO_FORCE=true pnpm check
```

Run from the **repo root**. Never a per-package `--filter` variant — `functions/` and
`packages/*` compile separately, so only the root run is truth. Then run the tests
covering the change (foreground, long timeout — never a background poll loop).

Don't start a full production build or a long local e2e run to reproduce a CI
failure; push and let CI verify. A red result still opens the draft PR, but the
checks line in the report stays `❌` and names what failed.

## 3b. Secrets: bound or lazy?

Runs when the diff adds a secret name (`infra/config/secrets.ts` `SECRET_NAMES`), a
`bind:` entry, or a `getSecret(`/`getSecretLazy(` call. Bound vs lazy decides whether a
missing value breaks one route or the whole Lambda
(`.docs/raw-sources/apps/plannix-services/.docs/LAZY_SECRETS.md`).

```bash
git -C <worktree> diff origin/<base>...HEAD -- infra apps packages | grep -nE '^\+.*(bind:|getSecret\(|getSecretLazy\(|"[A-Z0-9_]+",)'
```

For each new or newly-read secret, classify it:
- **Lazy** (`getSecretLazy`, no `bind:` entry): deploy-safe. If unset, only its call
  site fails. `✅ secret X lazy (unset → only <route> fails)`.
- **Bound** (in a `bind:` array): SST resolves it at init, so if it is unset on any stage
  the deploy takes down EVERY route on that function. Confirm it is set on each stage the
  merge deploys to (`staging` base → staging, plus prod on promotion). Check the PR body's
  deploy notes or a green `Set Secret` run. Not confirmed → STOP before merging:
  `❌ secret X bound but not confirmed set on <stages> → set it first`.

## 4. Resolve the PR + read its state

```bash
gh pr view $ARGUMENTS --json number,title,state,isDraft,baseRefName,headRefName,headRefOid,mergeable,mergeStateStatus,commits
```

Umbrella sub-PR: record `headRefOid` as `MERGED_TIP` and `git fetch origin <headRefName>` now.
Step 6b cuts the other sub-PRs at that SHA after the branch is gone.

STOP with a single `❌ <reason>` line if:
- `state` is not `OPEN` (already merged/closed — then skip to step 6 if the branch
  still exists). A `MERGED` PR is NOT a cue to open a replacement; step 2 runs only
  when the branch has no PR at all.
- `headRefName` is `dev` / `staging` / `master` (see guard rails).
- `mergeable` is `CONFLICTING` — name the conflict; don't attempt a resolution.

If `isDraft`, mark it ready (`gh pr ready <n>`) and add `✅ marked ready`.

Check how far behind base the branch is:

```bash
git -C /Users/leobo/Desktop/Repos/plannix rev-list --count HEAD..origin/<baseRefName>
```

If >10, rebase before merging: fetch, rebase **in the branch's own worktree** (never
the primary tree) onto `origin/<baseRefName>`, force-push with `--force-with-lease`
— and re-fetch immediately before that push, since the lease trusts your last fetch.
A rebase conflict STOPS the run: `❌ rebase conflict (<files>) → resolve manually`.

## 5. Wait for checks, then merge

```bash
gh pr checks $ARGUMENTS --watch
```

`--watch` blocks until every check reaches a terminal state, instead of reading a
still-`pending`/`skipping` snapshot as done. Freshly-triggered checks (marked ready
in step 4, or pushed in step 2) need a moment to register — an immediate `skipping`
is a not-started state, not a real skip.

After `--watch` returns, re-fetch for the PR's current head SHA before deciding —
never trust a cached or earlier run:

```bash
gh pr checks $ARGUMENTS
gh run list --commit "$(gh pr view $ARGUMENTS --json headRefOid --jq .headRefOid)"
```

- **All required checks pass** → merge:
  ```bash
  gh pr merge $ARGUMENTS --squash --delete-branch
  ```
  Checks line: `✅ checks 12/12`.
- **A check fails or stays red** → STOP, do not merge. Report
  `❌ checks 11/12 (<failing check>) → not merged, fix or confirm override` and end
  the run — steps 6-7 do not execute.
- **The developer explicitly said to merge despite red checks this turn** → that
  overrides the stop; merge and keep the checks line `❌` so the override is on the
  record. Invoking this skill alone is NOT that override.

Then confirm the merge landed:

```bash
gh pr view <n> --json state,mergedAt,mergeCommit
```

`--delete-branch` often reports a **local** sync failure (`cannot delete branch … used
by worktree`, or `'<base>' is already used by worktree at …` when another worktree has
the base checked out) while the merge itself succeeded — treat that as noise, verify
`state` is `MERGED`, don't re-merge. It aborts the rest of `--delete-branch`, so step 6
still has to delete BOTH the local and the remote branch by hand; don't read the flag
as having done it.

## 6. Clean up branch + worktree

```bash
git -C /Users/leobo/Desktop/Repos/plannix fetch origin --prune
git -C /Users/leobo/Desktop/Repos/plannix worktree list
```

For the merged branch only — never delete a worktree that isn't its:

- **Worktree first, branch second** — a branch checked out in a worktree can't be
  deleted. Re-check the worktree is clean (`git -C <worktree> status --porcelain`) →
  non-empty STOPS the run; don't discard work.
- **Don't use `log origin/<base>..HEAD` as the landed-oracle.** A squash-merge leaves
  every original commit unreachable from the base, so that list is non-empty on a
  perfectly clean run — stopping on it would halt every correct merge. Verify by
  CONTENT instead, and expect base-side work the branch never had:
  ```bash
  git -C /Users/leobo/Desktop/Repos/plannix diff --stat <branch-tip> origin/<base> -- <paths the branch touched>
  ```
  Empty → fully landed, proceed. Non-empty → confirm each file is incoming base work
  (`git log <branch-tip>..origin/<base> -- <file>`) before deleting anything.
- **Kill dev servers running from that worktree BEFORE removing it.** A Storybook or
  `pnpm dev` started inside keeps running after the directory is gone, holding its
  port (6006/6007/6008, 3000) against a path that no longer exists — the Storybook
  MCP servers then 500 on every call, every session, until killed by hand.
  ```bash
  pgrep -fl "/.claude/worktrees/<worktree-dir-name>/"
  ```
  Match the full path, not the bare directory name. Kill every matching PID, re-run
  `pgrep` to confirm none survive. This needs no extra consent — they belong to the
  worktree being deleted.
- `git -C /Users/leobo/Desktop/Repos/plannix worktree remove <path>` — worktrees hold
  large `node_modules`; if it hangs, remove in the background
  (`rm -rf <path> >/dev/null 2>&1 &`) and verify with `test -d`.
- `git -C /Users/leobo/Desktop/Repos/plannix branch -D <headRefName>` (safe: the
  squash means `-d` would refuse even though it landed).
- Remote: if `git ls-remote --heads origin <headRefName>` still shows it,
  `git push origin --delete <headRefName>`.

## 6b. Rebase the umbrella's other sub-PRs (umbrella sub-PR only)

Stacked sub-PRs still carry the merged sub-PR's commits under their old SHAs, so their diffs
repeat the merged change and the next squash can conflict. Replay only their own commits.

```bash
gh pr list --base <umbrella> --state open --json number,headRefName,headRefOid
```

Rebase the stack as a **chain**, lowest first (the PR whose tip is an ancestor of the others).
Rebasing each one independently onto the umbrella breaks the SHA ancestry between them, so
the next ship's step 1 would read every remaining sub-PR as a sibling and skip it.

- Lowest stacked PR: `onto = origin/<umbrella>`, `cut = MERGED_TIP`.
- Each next PR: when the previous PR's OLD tip is its ancestor → `onto = <previous NEW tip>`,
  `cut = <previous OLD tip>`. When it isn't (it forked from `MERGED_TIP` separately) →
  `onto = origin/<umbrella>`, `cut = MERGED_TIP`.
- A conflict or failed push stops the chain above it. The PRs below are already pushed and are fine.

For each, with that `onto`/`cut`:

1. **Stacked?** `git merge-base --is-ancestor <MERGED_TIP> <headRefOid>` fails → a sibling
   forked from the umbrella; leave it alone, no line. Ancestry broken by an earlier
   independent rebase → find the cut by tree instead: the ancestor `<headRefOid>~k` whose
   `^{tree}` equals `MERGED_TIP^{tree}` (equal trees = same code); none → `❌ #<n> no cut found`.
2. **Where:** the branch's own worktree if one has it checked out — must be clean and at
   `headRefOid`, else `❌ #<n> not rebased (<dirty|local diverges>)` and move on. Otherwise
   a temp detached worktree: `git worktree add --detach <scratchpad>/rebase-<n> <headRefOid>`
   (no `pnpm install` needed, nothing is built).
3. **Rebase:** `git -C <wt> rebase --onto <onto> <cut>`. Conflict →
   `git -C <wt> rebase --abort`, `❌ #<n> rebase conflict (<files>) → resolve manually`, stop the chain.
4. **Patches unchanged:** `git -C <wt> range-diff <cut>..<headRefOid> <onto>..HEAD`
   — every row `=` expected. Rows with `!` (context shifted by other umbrella work) are fine
   after a clean rebase; count them in the report line.
5. **Push:** `git -C <wt> push --force-with-lease=<headRefName>:<headRefOid> origin HEAD:<headRefName>`.
   The explicit SHA fails the lease if anyone pushed since `gh pr list` read it — report, never retry with a bare force.
6. **Tidy:** remove a temp worktree (`git worktree remove <path>`). A local branch without a
   worktree that still points at `headRefOid` → `git branch -f <headRefName> origin/<headRefName>`;
   pointing elsewhere → leave it, `⚠️ local <branch> has its own commits — not moved`.

Report: `✅ rebased N stacked sub-PRs onto umbrella (#a #b #c; M patches context-shifted)`.

## 7. Back-port if the base owes one

Squash-merging into `staging` leaves the commit **absent from `dev`**, silently
diverging the two long-lived branches.

- `staging` → **run the back-port now**, don't just flag it. Invoking this skill is
  the consent, same as for the merge. Follow `/leo-px-backport-staging-dev`
  (`.agents/commands/leo-px-backport-staging-dev.md`) step by step — it merges ALL of
  `origin/staging` into `dev` with a real merge commit (never a squash) and pushes.
  - A dirty primary tree is not a stop: the command's step 1 routes the back-port
    through a temporary worktree. It STOPS on a merge conflict or a rejected push.
    Honour those stops: emit `❌ back-port stopped (<reason>) → run
    /leo-px-backport-staging-dev manually`. Never resolve a back-port conflict blind.
  - Success → `✅ back-ported staging → dev (N commits, <sha>)`. The count comes from
    `origin/dev..origin/staging`, so it can exceed this PR's one commit — other
    un-back-ported work rides along. When N > 1 say so:
    `✅ back-ported staging → dev (N commits incl. this PR, <sha>)`.
- `dev` → `✅ no back-port owed`.
- umbrella branch → `✅ no back-port owed (umbrella #<n> owes it on landing)`.
- `master` → `❌ back-port owed to BOTH staging and dev` — flag only.

## 7b. Open the promotion PR if none is open (base `staging` only)

Runs after the back-port, only when the base was `staging`. Invoking this skill is the
consent to OPEN it as a draft — and nothing more.

```bash
gh pr list --base master --head staging --state open --json number,isDraft,url
```

- **One already open** → don't open another. `✅ promotion #<n> already open (<draft|ready>)`.
- **None open** → open a draft with the ships / risk / what-to-watch body:
  ```bash
  git -C /Users/leobo/Desktop/Repos/plannix log --oneline --no-decorate origin/master..origin/staging
  gh pr create --draft --base master --head staging --title "Staging" --body "..."
  ```
  Body: "Promotes staging → master (N commits)" + one bullet per commit (`#<pr> <title>`),
  then any risk or post-deploy action the commits carry. A PR whose title, branch and
  body carry no `DEV-\d+` goes through `list_projects` (team `DEV`, state `started`) and
  gets asked about ONE PR AT A TIME with AskUserQuestion (up to 4 PRs per call, one
  question each): likely 2-3 projects plus "No Linear issue". Never offer Belfort/Helix
  projects (labels only). Group the answers per project, create one issue each
  (`save_issue`, team `DEV`, Italian, status untouched, PR links inside), and list the PRs
  under it; "No Linear issue" PRs stay in a `### No Linear issue` section. Add
  `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
  `✅ opened promotion #<n> staging → master (draft, N commits)`.
- `origin/master..origin/staging` empty → skip, no line.
- **Never** `gh pr ready`, watch its checks, or merge it. The prod promotion is Leo's call
  (a master merge fires Deploy PROD); this step ends at "draft opened".

## 8. Document in Linear

Every shipped PR ends up as a Linear issue inside a project. Runs only after a successful
merge (a step-5 stop skips it). Use the Linear MCP; resolve every team/status/project ID with
the list tools, never guess one. Structure rules (project naming, status, labels, team `DEV`)
come from `linear-planning` — read `/Users/leobo/Desktop/Repos/plannix/.agents/skills/linear-planning/references/team-conventions.md`
before creating a project. A Linear failure never undoes the merge: `❌ linear … (<reason>)`.

### 8a. Is the PR part of multi-PR work?

Multi-PR when ANY holds:
- it is an umbrella sub-PR (base is an umbrella branch — see guard rails), or the umbrella itself;
- its title/body carries a series marker (`PR 2/4`, `part 2 of 4`, `(n/N)`) or links sibling PRs
  of the same series.

The **series name** is the umbrella PR's title, else the shared title prefix of the siblings.

**Multi-PR work: issue granularity follows the series' project.** Resolve the project first
(8c multi-PR rules: an existing series issue's project, else the series-name match, else the ask):
- Project is `Zero Bug Backlog` → **one issue per PR**, each in that project. An umbrella gets
  no issue of its own; its ship only moves the sub-PRs' issues (8d).
- Any other project → **one issue for the whole series**. With an umbrella, 8b runs keyed on the
  umbrella PR (its branch/body/number), never the sub-PR. Without one, the series issue is the
  one linking any sibling PR. Each PR's ship finds or creates that issue and just attaches its
  own PR link. Never create a per-PR issue.

### 8b. Find or create the issue

Multi-PR work outside `Zero Bug Backlog`: steps 1–2 check the umbrella PR and every sibling,
not just the shipped PR (8a).

1. Branch name (`headRefName`) or PR body contains an issue ID (`DEV-2971`) → `get_issue`; that's it.
2. Else search: `list_issues` with the PR number and title keywords; an issue already linking this
   PR URL is it.
3. Else create it (ship's consent covers this, no ask) following
   `/Users/leobo/Desktop/Repos/plannix/.claude/commands/leo-create-linear-issue.md`: Italian, TL;DR + two-part body (engineer part =
   `file → change → risk` table from the PR diff; `# ⚙️ PER GLI AGENTI` part = root cause, fix,
   verification from the PR body), team `DEV`, assignee `me`, one Type label, PR in `links`.
   Never reference `.claude/plans/` paths — inline instead.
   If the PR follows up a feature that has its own tracker issue, file it as a sub-issue of that issue and inherit its project instead of asking which project.

Then attach the PR link(s) (shipped PR + back-port commit when step 7 produced one) if missing.

### 8c. Put it in a project

Skip when the issue already has a project.

- **Multi-PR** → `list_projects` with the series name. Found → set it on the issue (no ask: the
  series already decided it). Not found → `AskUserQuestion` proposing a new project: name per
  conventions, team `DEV`, status `In Progress` (work has started), lead `me`, description =
  outcome + list of the series' PRs. Options: create it (Recommended) / pick an existing one /
  leave unattached. Create only on an explicit yes, then set it on the issue.
- **Single PR** → `list_projects` (active statuses: Backlog, Planned, In Progress) and rank by fit
  against the PR title, touched paths and the issue's area. `AskUserQuestion` with the top ≤3
  candidates (best first, one-line why each) plus `Chores` (the catch-all project for CI, tooling and
  housekeeping PRs; suggest it instead of "leave unattached", and rank it first for such PRs). Never create a project
  for a single PR, and never attach to a guess without the answer.

### 8d. Status

- Base `staging` → move the issue to `Released Staging` (`list_issue_statuses` to confirm it
  exists for the team, then `save_issue`). Status missing → `❌ linear <ID> not moved (no
  Released Staging state)`; never invent a different status.
- Umbrella sub-PR → leave the status alone; the umbrella's ship moves it.
- Series PR without an umbrella, outside `Zero Bug Backlog` → move the shared issue only when this
  PR's marker is the last one (`n/N` with n = N). Otherwise, or with no marker, leave it alone:
  `⏸ linear <ID> not moved (series PR n/N, not the last)`.
- Shipping the umbrella itself → move the umbrella's issue; under `Zero Bug Backlog`, move every
  issue in that project that links one of the umbrella's merged sub-PRs instead.
- Base `dev` → leave the status alone.

## Report

**Emit ONLY the checklist below plus a closing `Next:` line — no prose, no preamble, no summary paragraph.** One
line per item, `✅` succeeded / `❌` failed, skipped, or owed. Under ~80 chars, detail
inline.

**Both actions — the squash-merge AND the back-port — always get their own line.**
Neither is ever silent, neither folds into the other.

Base `dev` (no back-port owed):

```
✅ worktrees clean (3 checked)
✅ pnpm check + tests green
✅ merged #3205 "title" → dev (abc1234)
✅ checks 12/12
✅ worktree removed .claude/worktrees/foo
✅ branch deleted leo/foo (local + remote)
✅ no back-port owed
```

Base `staging` (back-port ran):

```
✅ merged #3210 "hotfix title" → staging (def5678)
✅ checks 12/12
✅ worktree removed .claude/worktrees/bar
✅ branch deleted leo/bar (local + remote)
✅ back-ported staging → dev (2 commits incl. this PR, 9abc012)
✅ opened promotion #3212 staging → master (draft, 3 commits)
✅ linear DEV-2971 → project "Cash" (existing) → Released Staging

Next: /ship 3214 (the next PR in the order)
Opportunity: promotion #3212 (draft, 3 commits) can go now; worth it if #3210 is part of a multi-deploy change
```

Umbrella sub-PR (squashed into the umbrella, stacked siblings rebased):

```
✅ merged #4551 "fold hedge funds" → leo/x-umbrella (6d3ea27)
✅ branch deleted leo/x-1-fold (local + remote)
✅ ticked #4551 in umbrella #4550
✅ rebased 4 stacked sub-PRs onto umbrella (#4552 #4553 #4554 #4555; 0 context-shifted)
✅ no back-port owed (umbrella #4550 owes it on landing)
✅ linear DEV-3020 (umbrella #4550's issue) ← #4551 linked

Next: /ship 4552
```

Step 2 ran (no PR existed):

```
✅ opened #3226 "fix(cash): time out saltedge requests" → dev (draft)
✅ checks 12/12
✅ merged #3226 → dev (abc1234)
✅ branch deleted leo/saltedge-timeout (local + remote)
✅ no back-port owed
```

Checks failed, merge withheld (step 5 stop — no further steps run):

```
✅ opened #3230 "fix(cash): dedupe reconcile events" → dev (draft)
❌ checks 11/12 (e2e-ui red) → not merged, fix or confirm override

Next: fix e2e-ui red, then re-run /leo-px-ship 3230
```

Rules:
- A `❌` line MUST name the cause on the same line — `❌ checks 11/12 (e2e-ui red)`,
  `❌ worktree kept (uncommitted changes)`, `❌ back-port stopped (dirty tree) → run
  /leo-px-backport-staging-dev manually`.
- Dirty non-blocking worktrees get one line naming them:
  `⚠️ 2 worktrees dirty (gen-module, model-ptf-reframe) — not blocking`.
- Killed dev servers get their own line, only when some were found:
  `✅ killed 2 dev servers in worktree (storybook :6006, :6007)`. None → no line.
- Linear always gets one line after a merge, saying what happened to issue + project:
  `✅ linear DEV-3012 (created) → project "Portfolios reconcile" (new) → Released Staging`,
  `✅ linear DEV-2971 → project "Cash" (existing) → Released Staging`,
  `❌ linear DEV-3013 created, project left unattached (declined)`.
- The merge line and the back-port line are mandatory whenever the merge happened.
  Other lines appear only for steps that actually ran — never pad.
- **Always end with one `Next:` line** after a blank line: the single most useful
  follow-up, concrete and actionable now. **Never the promotion**: a prod promotion is
  rarely urgent, so it is not a next action. Pick it from this order:
  1. A `❌` stop → the fix (`Next: fix e2e-ui red, then re-run /leo-px-ship 3230`).
  2. What this work unblocks or leaves open, if the conversation names one: the next PR
     in a ship order or umbrella, a gated Linear issue, a pending review comment, a
     follow-up PR the developer mentioned, a dirty worktree worth finishing.
  3. Nothing named → `Next: nothing owed — #<n> is shipped`.
  A second item, if any, goes on a `Then:` line — never more than two.
- **Promotion is an `Opportunity:` line, not a `Next:`**, and only when the base was
  `staging` and a promotion PR is open (opened in 7b or already there): after the
  `Next:`/`Then:` lines, `Opportunity: promotion #<p> (draft, N commits) can go now;
  worth it if <the work> is part of a multi-deploy change`. Say why it matters when the
  conversation shows it does (a series with a prod-ordered PR, something gated on prod);
  otherwise keep the generic wording. Still Leo's call — never ready/merge it.
- Besides the `Next:`/`Then:`/`Opportunity:` lines, the ONLY text allowed outside the checklist is a
  blocked-guard-rail stop (step 1, 2, or 4) or the step-5 checks-failed stop, each a
  single `❌ <reason>` line followed by its `Next:` line.
- **End the report after the checklist: no `Next:`, `Then:` or `Opportunity:` lines.** The reader asks for the next step when they want it; this overrides every closing-line rule and example above.
