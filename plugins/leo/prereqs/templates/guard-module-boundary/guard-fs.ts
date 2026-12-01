// Serves ddd-fcis: filesystem helpers shared by the module guard tests.
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { MODULES_DIR } from "./guard-config";

export function moduleNames(): string[] {
  return readdirSync(MODULES_DIR).filter(
    (name) =>
      !name.startsWith("_") &&
      !name.startsWith(".") &&
      statSync(join(MODULES_DIR, name)).isDirectory(),
  );
}

/** Every .ts file under dir; `__`-prefixed folders (fixtures, tests) are not architectural edges. */
export function tsFilesOf(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return entry.name.startsWith("__") || entry.name === "node_modules"
        ? []
        : tsFilesOf(path);
    }
    return entry.name.endsWith(".ts") ? [path] : [];
  });
}
