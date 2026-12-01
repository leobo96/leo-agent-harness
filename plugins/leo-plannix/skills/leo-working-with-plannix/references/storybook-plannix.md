# Storybook (Plannix values for `leo-storybook-run`)

- `Storybook directory`: `apps/web`; default port 6006 (often held by another worktree).
- `Storybook start command`: `STORYBOOK_STORIES_GLOB='<globs>' pnpm exec storybook dev -p <port> --no-open`.
- Glob example, relative to `.storybook`: `../src/@/modules/sandbox/roadmap-gift/**/*.stories.@(ts|tsx)` (comma-separated for several folders).
- `Base branch` for the changed-stories scope: `origin/staging` unless a preference says otherwise.
