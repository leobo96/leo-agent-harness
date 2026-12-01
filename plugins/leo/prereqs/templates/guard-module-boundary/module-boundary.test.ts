// Serves ddd-fcis: a module is reached only through its index.ts; nothing outside names a deeper path.
import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ALLOWED_DEEP_PATHS,
  MIGRATED_MODULES,
  MIN_MODULES,
  MODULE_IMPORT,
  MODULES_DIR,
  PACKAGE_ROOT,
  SEARCH_ROOTS,
} from "./guard-config";
import { moduleNames, tsFilesOf } from "./guard-fs";

const checkedModules = MIGRATED_MODULES.length > 0 ? MIGRATED_MODULES : moduleNames();

function deepImportsFromOutside(module: string): string[] {
  const offenders: string[] = [];
  for (const root of SEARCH_ROOTS) {
    for (const file of tsFilesOf(join(PACKAGE_ROOT, root))) {
      const path = relative(PACKAGE_ROOT, file);
      const isInside = file.startsWith(join(MODULES_DIR, module));
      if (isInside || ALLOWED_DEEP_PATHS.test(file)) continue;
      for (const [, target, deepPath] of readFileSync(file, "utf8").matchAll(MODULE_IMPORT)) {
        if (target === module && deepPath !== undefined) offenders.push(path);
      }
    }
  }
  return offenders;
}

describe("module boundaries", () => {
  it("searches the roots and modules it claims to search", () => {
    for (const root of SEARCH_ROOTS) {
      expect(existsSync(join(PACKAGE_ROOT, root))).toBe(true);
    }
    expect(checkedModules.length).toBeGreaterThanOrEqual(MIN_MODULES);
  });

  it.each(checkedModules)("%s is only reached through its index outside the module", (module) => {
    expect(deepImportsFromOutside(module)).toEqual([]);
  }, 30_000);

  it.each(checkedModules)("%s actually publishes an index.ts", (module) => {
    expect(existsSync(join(MODULES_DIR, module, "index.ts"))).toBe(true);
  });
});
