// NOTE: for repos that still use browser-mode CT; Plannix retired it (no `component` project, no CT in CI). Do not copy into a repo without existing *.ct.test.tsx files.
// Serves testing: the Node vitest config runs everything except *.ct.test.tsx, which belongs to the browser config.
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["**/*.test.{ts,tsx}"],
    exclude: ["**/node_modules/**", "**/*.ct.test.tsx", "**/*.isolated.test.tsx", "e2e/**"],
  },
});
