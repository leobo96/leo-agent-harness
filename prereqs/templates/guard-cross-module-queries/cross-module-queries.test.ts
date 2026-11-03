// Serves ddd-fcis: a query that reads another module lives in the composed-views layer, not in a module.
import { readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";
import { MODULE_IMPORT, MODULES_DIR } from "../guard-module-boundary/guard-config";
import { moduleNames, tsFilesOf } from "../guard-module-boundary/guard-fs";

// TODO(ask): file suffix that marks a query handler in this repo.
const QUERY_HANDLER_SUFFIX = ".qh.ts";

// Queries still awaiting a move to composed views; the list only shrinks.
const AWAITING_MOVE: string[] = [];
// Cross-module reads that legitimately stay (a simulation, a single settings lookup, an entitlement gate).
const STAYS: string[] = [];

function crossModuleQueries(): Map<string, string[]> {
  const found = new Map<string, string[]>();
  for (const name of moduleNames()) {
    const handlers = tsFilesOf(join(MODULES_DIR, name)).filter((file) => file.endsWith(QUERY_HANDLER_SUFFIX));
    for (const file of handlers) {
      const targets = new Set<string>();
      for (const [, target] of readFileSync(file, "utf8").matchAll(MODULE_IMPORT)) {
        if (target !== name) targets.add(target);
      }
      if (targets.size > 0) {
        found.set(relative(MODULES_DIR, file).split(sep).join("/"), [...targets].sort());
      }
    }
  }
  return found;
}

describe("cross-module queries", () => {
  it("sees the query handlers it claims to search", () => {
    const handlers = moduleNames().flatMap((name) =>
      tsFilesOf(join(MODULES_DIR, name)).filter((file) => file.endsWith(QUERY_HANDLER_SUFFIX)),
    );
    expect(handlers.length).toBeGreaterThan(0);
  });

  it("live only in composed views, bar the ones still listed here", () => {
    expect([...crossModuleQueries().keys()].sort()).toEqual([...AWAITING_MOVE, ...STAYS].sort());
  });

  it("has no stale entries in either list", () => {
    const offenders = new Set(crossModuleQueries().keys());
    expect([...AWAITING_MOVE, ...STAYS].filter((path) => !offenders.has(path))).toEqual([]);
  });
});
