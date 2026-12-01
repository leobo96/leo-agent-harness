// Serves ddd-fcis: shared repo-specific constants for the module guard tests. Every TODO(ask) needs an answer.
import { join } from "node:path";

// TODO(ask): directory holding one folder per module (parent of this __tests__ folder by default).
export const MODULES_DIR = join(import.meta.dirname, "..");

// TODO(ask): the import specifier that names a module root, e.g. "@app/modules" or "src/modules".
export const MODULE_IMPORT_ALIAS = "@app/modules";

// TODO(ask): directories scanned for importers, relative to PACKAGE_ROOT; include every sibling source tree.
export const SEARCH_ROOTS = ["src"];
export const PACKAGE_ROOT = join(MODULES_DIR, "..", "..");

// TODO(ask): paths allowed to deep-import a module (composition root, test fixtures).
export const ALLOWED_DEEP_PATHS = /\/(?:__fixtures__|__tests__\/fixtures)\//;

// TODO(ask): modules that publish an index.ts boundary; empty means every module folder is checked.
export const MIGRATED_MODULES: string[] = [];

// TODO(ask): raise to the real module count so an empty scan cannot pass vacuously.
export const MIN_MODULES = 1;
export const MODULE_IMPORT = new RegExp(
  `from\\s*"${MODULE_IMPORT_ALIAS.replace(/[/.]/g, "\\$&")}/([a-z0-9-]+)(/[^"]*)?"`,
  "g",
);
