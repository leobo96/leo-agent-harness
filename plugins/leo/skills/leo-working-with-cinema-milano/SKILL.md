---
name: leo-working-with-cinema-milano
description: Use when working in the Cinema Milano repo (TanStack Start page of today's Milan showtimes, scraper adapters, DDD cinemas module): loads its code style, frontend rules, module structure (DDD) and Leo's workflow and design taste, which used to live in the repo's .claude/rules.
---

# Working with Cinema Milano

Repo facts (commands, architecture, gotchas) stay in the repo's `CLAUDE.md`; these are the rules that apply while editing. Load the reference that matches the files in play.

## When to load which
- **Editing `src/lib/**`, `src/server/**` or `scripts/**`:** `references/modules.md` (module layout, public surface, domain, repos, queries, server fns).
- **Editing `src/routes/**` or `src/components/**`:** `references/frontend.md` (components, state, server data, Tailwind and shadcn, UX states).
- **Any code:** `references/codestyle.md` (comments, types, constants, nullish values, naming, collections, refactoring).
- **Starting work, git, design conversations:** `references/workflow-and-design-taste.md` (branch from `origin/master`, worktree path, commit rules, minimal Apple-feel taste, how to show design options).

## Related skills
- `add-cinema` (in the repo's own `.claude/skills`): add a cinema adapter or fix a broken one.
- `leo-design-refs`: fetch Mobbin and Refero references before designing a UI element.
- `leo-design-motion`: animation and interaction feel.
- The repo's `Base branch` is `master`; the generic git skills read it from the repo's `## Orchestrator` section.
