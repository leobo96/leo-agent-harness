import { describe, expect, it } from "vitest";
import { deriveNames } from "../derive-names";
import { buildFilePlan } from "../file-plan";

const names = deriveNames({ name: "vehicles" });
const base = "apps/plannix-services/src/modules/vehicles";

describe("buildFilePlan", () => {
  const plan = buildFilePlan(names, { userOwned: true, routes: false });
  const paths = plan.map((file) => file.path);

  it("emits exactly the 19 module files", () => {
    expect(paths).toHaveLength(19);
  });

  it("writes nothing outside the module folder without --routes", () => {
    expect(paths.every((path) => path.startsWith(base))).toBe(true);
  });

  it("places every file at its canonical path", () => {
    expect(paths).toEqual(
      expect.arrayContaining([
        `${base}/index.ts`,
        `${base}/internal/vehicles.module.ts`,
        `${base}/internal/vehicles.module.impl.ts`,
        `${base}/internal/core/domain/vehicle.entity.ts`,
        `${base}/internal/core/domain/__tests__/vehicle.entity.test.ts`,
        `${base}/internal/core/repos/vehicles.repo.ts`,
        `${base}/internal/core/commands/vehicle-commands.schema.ts`,
        `${base}/internal/core/commands/add-vehicle/add-vehicle.ch.ts`,
        `${base}/internal/core/commands/edit-vehicle/edit-vehicle.ch.ts`,
        `${base}/internal/core/commands/remove-vehicle/remove-vehicle.ch.ts`,
        `${base}/internal/core/commands/reset-vehicles/reset-vehicles.ch.ts`,
        `${base}/internal/core/queries/get-vehicle-by-id/get-vehicle-by-id.qh.ts`,
        `${base}/internal/core/queries/get-vehicle-by-id/get-vehicle-by-id.schema.ts`,
        `${base}/internal/core/queries/get-vehicles/get-vehicles.qh.ts`,
        `${base}/internal/core/queries/get-vehicles/get-vehicles.schema.ts`,
        `${base}/internal/implementations/vehicles.dynamoRepo.ts`,
        `${base}/internal/implementations/vehicles.table.ts`,
        `${base}/internal/implementations/vehicles.serializer.ts`,
        `${base}/internal/implementations/__tests__/vehicles.serializer.test.ts`,
      ]),
    );
  });

  it("adds the route file only with --routes", () => {
    const withRoutes = buildFilePlan(names, { userOwned: true, routes: true });

    expect(withRoutes).toHaveLength(20);
    expect(withRoutes.map((file) => file.path)).toContain(
      "apps/plannix-services/src/apps/main-api/routes/vehicles.routes.ts",
    );
  });

  it("mentions userId nowhere when not user-owned", () => {
    const notOwned = buildFilePlan(names, { userOwned: false, routes: true });

    for (const file of notOwned) expect(file.contents).not.toContain("userId");
  });

  it("emits no DAO anywhere and keeps the serializer out of core", () => {
    for (const file of plan) expect(file.contents).not.toMatch(/DAO/);
    expect(paths.filter((path) => path.includes("serializer"))).toEqual([
      `${base}/internal/implementations/vehicles.serializer.ts`,
      `${base}/internal/implementations/__tests__/vehicles.serializer.test.ts`,
    ]);
  });

  it("never imports implementations from core", () => {
    for (const file of plan.filter((entry) => entry.path.includes("/core/")))
      expect(file.contents).not.toContain("/implementations/");
  });

  it("gives every file non-empty contents", () => {
    for (const file of plan) expect(file.contents.length).toBeGreaterThan(0);
  });
});
