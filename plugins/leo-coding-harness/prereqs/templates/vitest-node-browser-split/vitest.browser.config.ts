// NOTE: for repos that still use browser-mode CT; Plannix retired it (no `component` project, no CT in CI). Do not copy into a repo without existing *.ct.test.tsx files.
// Serves testing: browser-mode component tests (*.ct.test.tsx) over Storybook stories; must exclude Node-run files.
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Forced prebundle: CI restores a stale node_modules/.vite and a stale prebundle reloads the iframe mid-run.
  optimizeDeps: { force: true },
  // TODO(ask): add the CSS pipeline plugin (e.g. Tailwind) so layout assertions run against styled DOM,
  // and the Storybook vitest plugin if stories are composed through it.
  test: {
    include: ["**/*.ct.test.tsx"],
    exclude: ["**/node_modules/**", "**/*.isolated.test.tsx"],
    // TODO(ask): enable browser mode with the repo's provider (playwright / webdriverio) and browser name.
  },
});
