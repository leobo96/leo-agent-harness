// Serves ddd-fcis: implementations name their store (<name>.dynamoRepo.ts); a bare .repo.ts is the interface.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MODULES_DIR } from "../guard-module-boundary/guard-config";
import { moduleNames } from "../guard-module-boundary/guard-fs";

// TODO(ask): store names the repo accepts; the regex below allows any <store>Repo suffix.
const STORE_SUFFIXED = /\.[a-z][A-Za-z]*Repo\.ts$/;
const DECLARES_REPOSITORY = /^export (abstract )?class [A-Za-z]+(Repository|Repo)\b/m;

type Implementation = { module: string; file: string; path: string };

function implementationsDirs(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== "node_modules")
    .flatMap((entry) => {
      const path = join(dir, entry.name);
      return entry.name === "implementations" ? [path] : implementationsDirs(path);
    });
}

function implementationFiles(): Implementation[] {
  return moduleNames().flatMap((module) =>
    implementationsDirs(join(MODULES_DIR, module)).flatMap((dir) =>
      readdirSync(dir)
        .filter((file) => file.endsWith(".ts"))
        .map((file) => ({ module, file, path: join(dir, file) })),
    ),
  );
}

// TODO(ask): modules that own persistence; the guard fails when this list and the tree disagree.
const MODULES_WITH_PERSISTENCE: string[] = [];

describe("repository implementation naming", () => {
  const files = implementationFiles();

  it("sees every module that owns persistence, at any implementations/ depth", () => {
    const covered = [...new Set(files.map((implementation) => implementation.module))].sort();
    expect(covered).toEqual([...MODULES_WITH_PERSISTENCE].sort());
  });

  it("names the backing store on every repository class", () => {
    const offenders = files
      .filter(({ path }) => DECLARES_REPOSITORY.test(readFileSync(path, "utf8")))
      .filter(({ file }) => !STORE_SUFFIXED.test(file))
      .map(({ module, file }) => `${module}/implementations/${file}`);
    expect(offenders).toEqual([]);
  });

  it("keeps the bare .repo.ts suffix for the interface outside implementations/", () => {
    const offenders = files
      .filter(({ file }) => file.endsWith(".repo.ts"))
      .map(({ module, file }) => `${module}/implementations/${file}`);
    expect(offenders).toEqual([]);
  });
});
