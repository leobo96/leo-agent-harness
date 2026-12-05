---
name: leo-triage-dependabot
description: Use when asked to triage open Dependabot PRs: gives one verdict per PR (READY, NEEDS-WORK or BLOCK) from the manifest diff, pin leaks, hazard packages and CI by head SHA. Report-only; needs `Base branch` and `Package manager`.
argument-hint: "[PR numbers, or empty = every open Dependabot PR]"
---

# Triage Dependabot PRs

Print one verdict per open Dependabot PR. `$ARGUMENTS` = PR numbers, or empty for all. **Report-only:** never merge, approve, close, rebase, push or post `@dependabot` comments. Each row ends with ONE suggested command, printed and not run.

Values: the repo's `## Orchestrator` keys (`leo-vocabulary`): `Base branch`, `Integration branch` (Dependabot may target it; use it as `<target>` when set, else the Base branch), `Package manager`. The repo slug comes from `gh repo view --json nameWithOwner`.

## Guard rails
- Absolute paths: `git -C <repo root>`, `gh ... -R <slug>`. Never `git stash`; never check out a PR branch in the primary tree.
- Inspect a PR through a throwaway ref and delete it at the end: `git -C <root> fetch -q origin <target> pull/<n>/head:refs/remotes/pr/<n>` ... `git -C <root> update-ref -d refs/remotes/pr/<n>`.
- `gh pr diff` takes no pathspec (`gh pr diff <n> -- file` silently returns nothing): use `git diff origin/<target>...pr/<n> -- <paths>`.
- No local builds or e2e runs; CI is the verifier.

## Steps
1. **Inventory:** `gh pr list -R <slug> --author 'app/dependabot' --state open --json number,title,baseRefName,headRefName,headRefOid,mergeable,createdAt`. A base other than `<target>` is BLOCK ("wrong base"). `mergeable: UNKNOWN`: re-query once with `gh pr view <n> --json mergeable`; still unknown is reported as unknown, never as fine. `CONFLICTING` is NEEDS-WORK; suggest `gh pr comment <n> -b '@dependabot recreate'`, or the rebase recipe in `leo-git-and-release-workflow` → `references/rebase-and-force-push.md`.
2. **Read the bumps from the manifest diff, not the PR body** (the body table truncates on big groups): `gh pr diff <n> -R <slug> --name-only`, then `git diff origin/<target>...pr/<n> -- '*package.json' pnpm-workspace.yaml` (or the manager's workspace file). Build `package: from → to` with the semver class and where it moved (catalog entry, `overrides`, or a literal version).
3. **Pin-leak check, re-read live every run:** `.github/dependabot.yml` (`ignore:` list) and the workspace catalog, `overrides` and the comment above each entry. A bump is a leak, so BLOCK, when:
   - the package is in the ignore list with a matching `update-types`;
   - its catalog entry is an exact version with a comment giving a pin reason (quote it); exact with no reason is NEEDS-WORK ("exact pin, reason unknown");
   - it is one half of a sibling pair pinned together and only one half moved;
   - it appears under `overrides`;
   - it belongs to a pinned family whose exact name the ignore list lacks (the ignore list matches exact names, so a new client of a pinned SDK family gets through; read the family from the ignore list and catalog comments).
   Suggested fix for a leak: drop it from the group, add the name to the ignore list (print the YAML lines), then `@dependabot recreate`.
4. **Hazard packages are NEEDS-WORK unless CI already proves them:** a browser-test tool bump needs the CI container image to match the new version (grep the workflows); a monitoring or telemetry SDK bump can leave a nested old copy, so check the lockfile resolution, not the peer range (`git show <sha>:<lockfile> | grep -A3 '<pkg>@'`); an `@types/node` major is BLOCK unless the Node runtime moves in the same PR; an auth-library minor or major is BLOCK when a decision or tracker issue pins it, a patch is allowed; a framework, React or router bump needs the host's preview check green on the head SHA; any major: open the release notes from the PR body and name the breaking items that touch our imports (`grep -rn "from '<pkg>'"`).
5. **Catalog drift and lockfile float:** a package used by more than one workspace package must change in the catalog with every consumer still on `catalog:`; a literal version edit in one `package.json` is NEEDS-WORK (the workspace-lint check fails on it). List lockfile specifier deltas (`git diff origin/<target>...pr/<n> -- <lockfile> | grep -E '^[+-]\s+specifier:' | sort | uniq -c`); a delta outside the bump list is NEEDS-WORK ("unintended float: <pkg>").
6. **CI by head SHA: report what ran, not just what is green:** `gh run list -R <slug> --commit <headRefOid> --json name,status,conclusion,event`, `gh pr checks <n> -R <slug>`, and the failing steps via `gh run view <id> --json jobs`. Read the repo's PR-checks workflow for which jobs exist and which are path-gated; a missing job that the workflow does not run is not a gap. Report each job as `ran-green`, `ran-red` or `skipped`. A red check is NEEDS-WORK with the first error line (`gh run view <id> --log-failed | grep -m3 -E 'error TS|Error:|Failed'`); a missing-secret failure is "not a code signal", never a pass. **A type check alone is never READY:** when the unit or bundle jobs were skipped on a bump that affects them, the verdict is at best NEEDS-WORK ("units/bundle not exercised"); path-gated jobs are not changed by a non-Dependabot re-push.

## Output
First line `N PRs: x READY, y NEEDS-WORK, z BLOCK`, then one table, BLOCK rows first: `PR | Verdict | Deciding reason | Suggested command (not run)`. Under it, per PR, at most 5 bullets (leaks with the quoted pin reason, hazards, drift, the CI matrix). End with the single highest-value next action.
