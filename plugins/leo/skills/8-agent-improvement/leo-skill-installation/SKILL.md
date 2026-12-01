---
name: leo-skill-installation
description: Use when asked to weigh adding a plugin, skill, MCP server, rule or always-loaded instruction, or why a session's startup context feels heavy: weigh the per-session token cost and prefer on-demand over always-loaded.
---

# Context bloat prevention

Every plugin, skill, MCP server, and rule loads tokens into every session's context. Before adding
any of them, weigh the cost — and when the user asks to add one, prompt:

> "This will add ~N tokens to every session's context. Want to proceed, or keep it as on-demand?"

## Rules
- **Prefer on-demand over always-loaded.** A rule that's only relevant in one area gets `paths:`
  frontmatter (loads on-demand); a procedure only the user should start gets a skill with
  `disable-model-invocation: true`, so Claude cannot start it on its own. Keep unscoped rules terse and cross-cutting.
- **Project skills** live in `.agents/skills/<name>/`, symlinked into `.claude/skills/`
  (`ln -s ../../.agents/skills/<name> .claude/skills/<name>`); unlink dormant ones to save context.
- **Full audit** of accumulated plugins, permissions, rules, memory, and MCP servers: weigh each against the per-session cost above, one at a time.
- **Hook scripts run in plain non-interactive bash:** `grep -P` silently matches nothing (use `-E` and POSIX classes), use the repo-pinned biome via `pnpm exec`, and reference scripts via `"$CLAUDE_PROJECT_DIR/..."` since cwd is not the repo root. Test by piping JSON into the script.
- **Mirrored plugin hooks are wired in personal settings (`~/.claude/settings.json`, or the enabled plugin's `hooks.json`), never the repo's `.claude/settings.json`:** the repo only vendors the scripts, so one user's hook choices stay out of team config.
- **Install skills and plugins at user level** unless told project level. For skill discovery run `npx skills find <query>` instead of listing already-loaded skills.
