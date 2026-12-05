---
name: leo-dev-servers
description: Use when starting the dev servers or Storybook for the current worktree, after checking the gitignored env files and any local auth database; Storybook picks a free port and narrows to the changed stories.
---

# Dev servers for this worktree

Keys: `Dev servers` (one command per server, with its ready and failure log patterns), `Local env files` (gitignored files a worktree needs, copied from the primary checkout), `Dev server preflight` (extra repo checks, optional), `Install command`. One undefined: `leo-vocabulary`.

"Start dev servers" means ALL servers in `Dev servers`, run from the worktree the session works in. Absolute paths: `P=$(git worktree list --porcelain | awk '/^worktree /{print $2; exit}')` is the primary checkout, `W=$(git rev-parse --show-toplevel)` the worktree. Never echo a secret value; check files by existence, never `cat` them.

## 1. Env files: copy what is missing, never overwrite
For each file in `Local env files`: present in `$W` means keep it (`cp -n`), since the worktree copy is often newer than the primary's. Missing in both: report `❌ <file> missing in primary` and stop.

## 2. Preflight
Run the checks `Dev server preflight` names (a repo may require env values pointing at the right stage, or a local database migration before any server starts; never migrate or copy a database under a running server).
- `$W/node_modules` missing: run the install command.
- A singleton process (for example a stage-bound dev tool) already running in any worktree: report its path and stop; two of them on one stage fight.
- A port busy: report the PID's cwd (`lsof -p <pid> | grep cwd`). Same worktree: reuse. Another worktree: ask before killing.

## 3. Start every server
Run each in the background from `$W`, leading with `pwd`. Then wait with ONE blocking loop per server on its output file (no repeated polls): its ready pattern means up, its failure pattern means stop and show the tail. A tool that never exits is watched, not waited on, and killed by PID (`leo-shell-safety`). A personal or shared stage: ask before touching another developer's.

## 4. Report
One line per file checked or copied, one per server with its URL and worktree, then how to sign in if the repo says so. Servers stay up until the user says stop; kill them and their children before the worktree is removed or the session ends.

## Also covers
- **Storybook for the current worktree:** When asked to start or show Storybook: read `references/storybook.md`.
