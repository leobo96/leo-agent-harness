import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { writeFilePlan } from "../../gen-module";
import { renderChecklist } from "../checklist";
import { deriveNames } from "../derive-names";
import { buildFilePlan } from "../file-plan";

let dir: string;
afterEach(() => dir && rmSync(dir, { recursive: true, force: true }));

describe("writeFilePlan", () => {
  it("writes every planned file, creating parent directories", () => {
    dir = mkdtempSync(join(tmpdir(), "gen-module-"));
    const names = deriveNames({ name: "vehicles" });
    const plan = buildFilePlan(names, { userOwned: true, routes: false });

    writeFilePlan(plan, dir);

    for (const file of plan) {
      const written = join(dir, file.path);
      expect(existsSync(written)).toBe(true);
      expect(readFileSync(written, "utf8")).toBe(file.contents);
    }
  });

  it("refuses to write when the module folder already exists", () => {
    dir = mkdtempSync(join(tmpdir(), "gen-module-"));
    const names = deriveNames({ name: "vehicles" });
    const plan = buildFilePlan(names, { userOwned: true, routes: false });

    writeFilePlan(plan, dir);

    expect(() => writeFilePlan(plan, dir)).toThrow(/already exists/);
  });

  it("refuses when only the route file already exists", () => {
    dir = mkdtempSync(join(tmpdir(), "gen-module-"));
    const names = deriveNames({ name: "vehicles" });
    const plan = buildFilePlan(names, { userOwned: true, routes: true });
    const routeFile = plan.find((file) => file.path.includes("routes/"));
    if (routeFile == null) throw new Error("no route file in plan");

    mkdirSync(dirname(join(dir, routeFile.path)), { recursive: true });
    writeFileSync(join(dir, routeFile.path), "// hand-written", "utf8");

    expect(() => writeFilePlan(plan, dir)).toThrow(/already exists/);
    expect(readFileSync(join(dir, routeFile.path), "utf8")).toBe(
      "// hand-written",
    );
  });
});

describe("renderChecklist", () => {
  const names = deriveNames({ name: "vehicles" });
  const text = renderChecklist(names, {
    userOwned: true,
    routes: false,
    fileCount: 19,
  });

  it("names every wiring step the script did not perform", () => {
    expect(text).toContain("DependencyList.ts");
    expect(text).toContain("module_vehicles");
    expect(text).toContain("createVehiclesModule");
    expect(text).toContain("VEHICLES_TABLE_NAME");
    expect(text).toContain("pnpm check");
  });

  it("warns that knip flags an unwired module", () => {
    expect(text).toContain("knip");
  });

  it("points at --routes when the route file was not generated", () => {
    expect(text).toContain("--routes");
  });
});

describe("generated module", () => {
  it("type-checks against the real plannix-services project", () => {
    const repoRoot = join(import.meta.dirname, "../../..");
    const cacheDir = join(repoRoot, "apps/plannix-services/node_modules/.cache");
    mkdirSync(cacheDir, { recursive: true });
    dir = mkdtempSync(join(cacheDir, "gen-module-check-"));
    const names = deriveNames({ name: "gizmos" });
    const plan = buildFilePlan(names, { userOwned: true, routes: false });
    writeFilePlan(plan, dir);

    const servicesSrc = join(repoRoot, "apps/plannix-services/src");
    const generatedModule = join(dir, "apps/plannix-services/src/modules/gizmos");
    writeFileSync(
      join(dir, "tsconfig.json"),
      JSON.stringify({
        extends: join(repoRoot, "apps/plannix-services/tsconfig.json"),
        compilerOptions: {
          rootDir: repoRoot,
          noEmit: true,
          paths: {
            "hono-apps/modules/gizmos/*": [`${generatedModule}/*`],
            "hono-apps/*": [`${servicesSrc}/*`],
            "src/*": [join(repoRoot, "apps/be-common/src/*")],
            "infra-config/*": [join(repoRoot, "infra/config/*")],
          },
        },
        include: [`${generatedModule}/**/*.ts`],
        exclude: [],
      }),
    );

    const result = spawnSync(
      join(repoRoot, "node_modules/.bin/tsc"),
      ["-p", join(dir, "tsconfig.json")],
      { encoding: "utf8" },
    );
    expect(result.stdout + result.stderr).toBe("");
    expect(result.status).toBe(0);
  }, 180_000);
});
