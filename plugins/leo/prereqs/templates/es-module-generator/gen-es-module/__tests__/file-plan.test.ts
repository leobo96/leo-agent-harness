import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { writeEsFilePlan } from "../../gen-es-module";
import { renderEsChecklist } from "../checklist";
import { deriveEsNames } from "../es-names";
import { buildEsFilePlan, subdomainRoots } from "../file-plan";

const names = deriveEsNames({ name: "widget-accounts" });
let dir = "";
afterEach(() => {
  if (dir !== "") rmSync(dir, { recursive: true, force: true });
});

describe("buildEsFilePlan", () => {
  const plan = buildEsFilePlan(names);

  it("places every file under one of the subdomain's two roots", () => {
    const roots = subdomainRoots(names);

    expect(
      plan.every((file) => roots.some((root) => file.path.startsWith(root))),
    ).toBe(true);
    expect(new Set(plan.map((file) => file.path)).size).toBe(plan.length);
  });

  it("generates the aggregate, both repositories, the projector and the side effect", () => {
    const paths = plan.map((file) => file.path);

    expect(paths).toEqual(
      expect.arrayContaining([
        "apps/wealth-es/src/modules/widget-accounts/internal/core/domain/widget-account.aggregate.ts",
        "apps/wealth-es/src/modules/widget-accounts/internal/core/schemas/widget-account.schema.ts",
        "apps/wealth-es/src/modules/widget-accounts/internal/__tests__/widget-accounts.module.test.ts",
        "apps/wealth-es/src/modules/widget-accounts/internal/implementations/widget-accounts.eventStoreRepo.ts",
        "apps/wealth-es/src/modules/widget-accounts/internal/core/repos/widget-accounts.repo.ts",
        "apps/wealth-es/src/modules/widget-accounts/internal/core/queries/find-widget-account/find-widget-account.qh.ts",
        "apps/wealth-es/src/modules/widget-accounts/internal/core/queries/list-widget-accounts/list-widget-accounts.qh.ts",
        "apps/wealth-es/src/_projections/widget-accounts/index.ts",
        "apps/wealth-es/src/_projections/widget-accounts/widget-account.projector.ts",
        "apps/wealth-es/src/_projections/widget-accounts/repos/widget-account.read-model.ts",
        "apps/wealth-es/src/_projections/widget-accounts/repos/widget-accounts-projection.repo.ts",
        "apps/wealth-es/src/_projections/widget-accounts/handle-widget-account-event.ts",
        "apps/wealth-es/src/_projections/widget-accounts/queries/get-widget-account-by-id/get-widget-account-by-id.qh.ts",
      ]),
    );
  });

  it("names the projection repository in the plural", () => {
    const repoInterface = plan.find((file) =>
      file.path.endsWith("/_projections/widget-accounts/repos/widget-accounts-projection.repo.ts"),
    );

    expect(repoInterface?.contents).toContain(
      "export interface IWidgetAccountsProjectionRepository",
    );
  });

  it("writes no router and no as-cast", () => {
    expect(plan.some((file) => file.path.includes("router"))).toBe(false);
    const code = (contents: string) =>
      contents
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/.*$/gm, "")
        .replace(/"[^"\n]*"/g, '""');
    expect(
      plan.filter((file) => / as (?!const\b)\w/.test(code(file.contents))),
    ).toEqual([]);
  });
});

describe("writeEsFilePlan", () => {
  it("writes every planned file", () => {
    dir = mkdtempSync(join(tmpdir(), "gen-es-module-"));
    const plan = buildEsFilePlan(names);

    writeEsFilePlan(names, plan, dir);

    for (const file of plan) {
      expect(readFileSync(join(dir, file.path), "utf8")).toBe(file.contents);
    }
  });

  it("refuses when either root already exists", () => {
    dir = mkdtempSync(join(tmpdir(), "gen-es-module-"));
    const [, projections = ""] = subdomainRoots(names);
    mkdirSync(join(dir, projections), { recursive: true });

    expect(() => writeEsFilePlan(names, buildEsFilePlan(names), dir)).toThrow(
      /already exists/,
    );
    expect(existsSync(join(dir, subdomainRoots(names)[0] ?? ""))).toBe(false);
  });
});

describe("renderEsChecklist", () => {
  const text = renderEsChecklist(names, { fileCount: 31, addedSubdomain: true });

  it("names every wiring step the script did not perform", () => {
    expect(text).toContain("pnpm check");
    expect(text).toContain("apps/wealth-es/src/index.ts");
    expect(text).toContain("subdomain-registry.ts");
    expect(text).toContain("knip");
  });

  it("sends plannix-services to call the wealth-es module directly, no host module", () => {
    expect(text).toContain("DependencyRegistry");
    expect(text).toContain("widget-account-event.envelope.ts");
    expect(text).toContain("widget-accounts.dynamoRepo.ts");
  });

  it("says whether it touched WealthSubdomain", () => {
    expect(text).toContain('Added "widget_account" to WealthSubdomain');
    expect(
      renderEsChecklist(names, { fileCount: 31, addedSubdomain: false }),
    ).toContain("was already a WealthSubdomain member");
  });
});
