---
name: leo-px-storybook
description: Use when asked to start or show Storybook for the current worktree: picks a free port (never assumes 6006), starts it narrowed to the changed stories, and links each story from the index. Takes an optional folder, file or component name.
---

# Storybook for this worktree

Run from the worktree the session works in: `W=$(git rev-parse --show-toplevel)`. Absolute paths everywhere. Scope: the argument if given (a folder, a file or a component name), otherwise the `*.stories.tsx` files changed vs the resolved base (`origin/staging` unless a preference says otherwise), tracked and untracked.

## 1. Pick the port
Another worktree often holds 6006. Reuse a server only if it serves THIS worktree.
```bash
lsof -iTCP -sTCP:LISTEN -P -n | grep -E ':60[0-9]{2} '
```
- For each listening port, `lsof -p <pid> | grep cwd` must be inside `$W/apps/web` to reuse it.
- Otherwise take the first free port from 6006 up.

## 2. Start it (skip if reused)
```bash
cd $W/apps/web && STORYBOOK_STORIES_GLOB='<globs>' pnpm exec storybook dev -p <port> --no-open
```
- Run in the background and track the PID.
- Narrow `STORYBOOK_STORIES_GLOB` to the in-scope story folders (paths relative to `.storybook`, e.g. `../src/@/modules/sandbox/roadmap-gift/**/*.stories.@(ts|tsx)`, comma-separated): it cuts build time and RAM. No narrowing when the scope is wide.
- No `node_modules` in `$W`: say so and stop; do not install without asking.
- Wait until `curl -sf http://localhost:<port>/index.json` answers (up to 60 s). Still not up: show the last log lines and stop.

## 3. Link the stories
Never guess ids. Read them from `curl -s http://localhost:<port>/index.json`, keep entries with `type == "story"` whose `importPath` is an in-scope story file, and link `http://localhost:<port>/?path=/story/<id>`. Group by component, one line per story.

## 4. Report
- The base URL and the PID (kill by PID later, never `pkill`).
- Stories grouped by component with their links.
- Scope files that produced no story in the index (usually a typo in the glob or a story export that failed to load).
- Do not open a browser or take screenshots unless asked.
