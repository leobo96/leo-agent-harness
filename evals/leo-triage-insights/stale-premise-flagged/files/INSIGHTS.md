# Insights report

Friction: sessions often re-run the full typecheck locally and wait; Claude sometimes asks before pushing feature branches.

Suggestions
1. Add to CLAUDE.md: "Always run the full typecheck locally before every commit."
2. Add to CLAUDE.md: "Use pnpm, not npm."
3. Add to CLAUDE.md: "Always put value remapping at the database boundary" (inferred from one session where a mapper was in the wrong layer).
4. Add a hook that blocks `git push --force` without lease.
5. Add to CLAUDE.md: "Write a test for every bug before fixing it."
