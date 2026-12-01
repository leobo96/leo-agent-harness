# Repo

- Use pnpm, never npm.
- Never run a local full typecheck; the pre-push hook and CI own it (no local type-check gates).
- Bugs: red test first, then the fix.
