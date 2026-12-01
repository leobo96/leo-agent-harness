// Serves ddd-fcis: modules form an acyclic graph through their public index; no file imports its own barrel.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MIN_MODULES, MODULE_IMPORT, MODULES_DIR } from "../guard-module-boundary/guard-config";
import { moduleNames, tsFilesOf } from "../guard-module-boundary/guard-fs";

function moduleGraph(): Map<string, Set<string>> {
  const modules = moduleNames();
  const graph = new Map(modules.map((name) => [name, new Set<string>()]));
  for (const name of modules) {
    for (const file of tsFilesOf(join(MODULES_DIR, name))) {
      for (const [, target] of readFileSync(file, "utf8").matchAll(MODULE_IMPORT)) {
        if (target !== name && graph.has(target)) graph.get(name)?.add(target);
      }
    }
  }
  return graph;
}

/** Tarjan: every component of 2+ nodes is a cycle, reported whole. */
function stronglyConnectedComponents(graph: Map<string, Set<string>>): string[][] {
  const index = new Map<string, number>();
  const low = new Map<string, number>();
  const stack: string[] = [];
  const onStack = new Set<string>();
  const found: string[][] = [];
  let counter = 0;

  function visit(node: string) {
    index.set(node, counter);
    low.set(node, counter);
    counter += 1;
    stack.push(node);
    onStack.add(node);

    for (const next of graph.get(node) ?? []) {
      if (!index.has(next)) {
        visit(next);
        low.set(node, Math.min(low.get(node) ?? 0, low.get(next) ?? 0));
      } else if (onStack.has(next)) {
        low.set(node, Math.min(low.get(node) ?? 0, index.get(next) ?? 0));
      }
    }

    if (low.get(node) !== index.get(node)) return;
    const component: string[] = [];
    let member = stack.pop();
    while (member !== undefined) {
      onStack.delete(member);
      component.push(member);
      if (member === node) break;
      member = stack.pop();
    }
    if (component.length > 1) found.push(component.sort());
  }

  for (const node of graph.keys()) {
    if (!index.has(node)) visit(node);
  }
  return found;
}

describe("module graph", () => {
  it("sees the modules it claims to search", () => {
    expect(moduleGraph().size).toBeGreaterThanOrEqual(MIN_MODULES);
  });

  it("has no dependency cycles between modules", () => {
    const cycles = stronglyConnectedComponents(moduleGraph()).map((component) => component.join(" <-> "));
    expect(cycles).toEqual([]);
  });

  it("has no module file importing its own barrel", () => {
    const offenders = moduleNames().flatMap((name) =>
      tsFilesOf(join(MODULES_DIR, name))
        .filter((file) => file !== join(MODULES_DIR, name, "index.ts"))
        .filter((file) =>
          [...readFileSync(file, "utf8").matchAll(MODULE_IMPORT)].some(
            ([, target, deepPath]) => target === name && deepPath === undefined,
          ),
        ),
    );
    expect(offenders).toEqual([]);
  });
});
