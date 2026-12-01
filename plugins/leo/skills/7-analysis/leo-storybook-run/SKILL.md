---
name: leo-storybook-run
description: Use when asked to start or show Storybook for the current worktree: picks a free port, starts it narrowed to the changed stories, and links each story from the index. Takes an optional folder, file or component name.
---

# Storybook for this worktree

Keys: `Storybook directory` (where it runs), `Storybook start command` (with `<port>` and `<globs>` placeholders), `Base branch`. One undefined: `leo-vocabulary`.

Run from the worktree the session works in: `W=$(git rev-parse --show-toplevel)`; absolute paths everywhere. Scope: the argument if given (a folder, a file or a component name), otherwise the `*.stories.tsx` files changed against `origin/<Base branch>`, tracked and untracked.

## 1. Pick the port
Another worktree often holds the default port. Reuse a server only if it serves THIS worktree.
```bash
lsof -iTCP -sTCP:LISTEN -P -n | grep -E ':60[0-9]{2} '
```
For each listening port, `lsof -p <pid> | grep cwd` must be inside `$W/<Storybook directory>` to reuse it. Otherwise take the first free port from the default up (never assume it is free).

## 2. Start it (skip if reused)
Run `Storybook start command` from `$W/<Storybook directory>` in the background and track the PID. Replace `<globs>` with the in-scope story folders (comma-separated, relative to the Storybook config directory): it cuts build time and RAM; no narrowing when the scope is wide. No `node_modules` in `$W`: say so and stop; never install without asking. Wait until `curl -sf http://localhost:<port>/index.json` answers (up to 60 s); still not up: show the last log lines and stop.

## 3. Link the stories
Never guess ids. Read them from `curl -s http://localhost:<port>/index.json`, keep entries with `type == "story"` whose `importPath` is an in-scope story file, and link `http://localhost:<port>/?path=/story/<id>`. Group by component, one line per story.

## 4. Report
- The base URL and the PID (kill by PID later, `leo-shell-safety`).
- Stories grouped by component with their links.
- Scope files that produced no story in the index (usually a typo in the globs or a story export that failed to load).
- No browser and no screenshots unless asked.
