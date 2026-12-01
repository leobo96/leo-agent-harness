---
name: leo-frontend-performance
description: Use when building or reviewing frontend screens for perceived speed (loading states, prefetching, optimistic updates, parallel reads, interaction latency) or code that fetches, caches, persists, saves or redirects on server data (persisted caches, save panels, failure cases).
---

# Frontend performance (perceived speed)

Target: the app feels like a native desktop app from the first minute, not only after everything has loaded once. Judge measured time and perceived speed in loads and in every interaction: filling a form, moving to the next step, saving, switching a tab or period.

## No needless loading
- Never show a skeleton or spinner when the data is already cached, for a refetch, or for an action that finishes under about 300 ms.
- Keep the previous data on screen while new data arrives.
- Advance steps and apply saves optimistically and roll back only on error. Exception: a panel or form that closes on save waits for the server (`references/data-flow.md` rule 3).

## Warm ahead of the user
- Prefetch route code and reads in loaders, on link intent, and when the browser is idle after sign-in.
- Never chain reads that can run in parallel. Reuse the query cache on return.

## Interaction budget
- Sheets, menus, tabs and toggles respond in the next frame; typing and scrolling never lag (INP under 100 ms).
- Animate only `transform` and `opacity` (`leo-design-motion`).
- A chart does not animate itself; a period or currency change swaps the figures in the same frame.

## Verify
- Measure before claiming a gain: a throttled profile or the repo's performance check, not a feeling.
- Loading states keep the loaded layout (`leo-react-components` → `references/loading-states.md`).

## Also covers
- **Server data flow:** When code fetches, caches, persists, saves or redirects on server data: read `references/data-flow.md`.
