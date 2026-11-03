import { describe, expect, it } from "vitest";
import { deriveNames } from "../derive-names";
import {
  addCommandTemplate,
  commandsSchemaTemplate,
  editCommandTemplate,
  dynamoRepoTemplate,
  entityTemplate,
  entityTestTemplate,
  getByIdQueryTemplate,
  indexTemplate,
  getByIdSchemaTemplate,
  listQueryTemplate,
  listSchemaTemplate,
  moduleImplTemplate,
  moduleInterfaceTemplate,
  removeCommandTemplate,
  repoTemplate,
  resetCommandTemplate,
  routesTemplate,
  serializerTemplate,
  serializerTestTemplate,
  tableTemplate,
} from "../templates";

const names = deriveNames({ name: "vehicles" });

describe("entityTemplate", () => {
  const source = entityTemplate(names);

  it("exposes state through a snapshot getter, not toSnapshot", () => {
    expect(source).toContain("get snapshot(): VehicleState");
    expect(source).not.toContain("toSnapshot");
  });

  it("prefixes generated ids", () => {
    expect(source).toContain("`veh_${randomUUID()}`");
  });

  it("stamps created_at and last_update from one timestamp at create", () => {
    expect(source).toContain("created_at: timestamp");
    expect(source).toContain("last_update: timestamp");
  });

  it("defaults deleted to false exactly once, in create", () => {
    expect(source.match(/deleted: false/g)).toHaveLength(1);
  });

  it("moves only last_update on touch", () => {
    expect(source).toContain("touch(now: string): void");
    expect(source).not.toContain("created_at: now");
  });
});

describe("serializerTemplate", () => {
  const source = serializerTemplate(names, { userOwned: true });

  it("is the plural-named class with fromRow and toRow, no DAO", () => {
    expect(source).toContain("export class VehiclesSerializer");
    expect(source).toContain("static fromRow(row: VehicleRow): Vehicle");
    expect(source).toContain(
      "static toRow(vehicle: Vehicle, userId: string): VehicleRow",
    );
    expect(source).not.toContain("DAO");
  });

  it("reads deleted directly, with no defensive coalesce", () => {
    expect(source).toContain("deleted: row.deleted");
    expect(source).not.toContain("?? false");
  });

  it("splits Money across the currency and value keys", () => {
    expect(source).toContain("currency: state.value.currency");
    expect(source).toContain("value: state.value.value");
  });

  it("lists every Row field in toRow instead of returning the snapshot", () => {
    expect(source).toContain("userSub: userId,");
    expect(source).not.toMatch(/return state;|\.\.\.state/);
  });

  it("drops the key argument when not user-owned", () => {
    const notOwned = serializerTemplate(names, { userOwned: false });
    expect(notOwned).toContain("static toRow(vehicle: Vehicle): VehicleRow");
    expect(notOwned).not.toContain("userSub");
  });
});

describe("repoTemplate", () => {
  it("takes includeDeleted on both reads when user-owned", () => {
    const source = repoTemplate(names, { userOwned: true });
    expect(source).toContain(
      "get_all: (userId: string, includeDeleted?: boolean) => Promise<Vehicle[]>",
    );
    expect(source).toContain(
      "find: (userId: string, id: string, includeDeleted?: boolean) => Promise<Vehicle | undefined>",
    );
  });

  it("drops every userId param when not user-owned", () => {
    const source = repoTemplate(names, { userOwned: false });
    expect(source).not.toContain("userId");
  });

  it("speaks the entity only: no Row, no DAO", () => {
    const source = repoTemplate(names, { userOwned: true });
    expect(source).not.toContain("DAO");
    expect(source).not.toContain("Row");
  });
});

describe("command templates", () => {
  it("declares the four commands as one discriminated union", () => {
    const source = commandsSchemaTemplate(names);
    expect(source).toContain('z.discriminatedUnion("command"');
    for (const command of [
      "add-vehicle",
      "edit-vehicle",
      "remove-vehicle",
      "reset-vehicles",
    ])
      expect(source).toContain(`"${command}"`);
  });

  it("returns void from every handler", () => {
    const opts = { userOwned: true };
    for (const template of [
      addCommandTemplate,
      editCommandTemplate,
      removeCommandTemplate,
      resetCommandTemplate,
    ])
      expect(template(names, opts)).toContain("Promise<void>");
  });

  it("throws NotFoundError when editing or removing a missing entity", () => {
    const opts = { userOwned: true };
    expect(editCommandTemplate(names, opts)).toContain("NotFoundError");
    expect(removeCommandTemplate(names, opts)).toContain("NotFoundError");
  });

  it("tombstones rather than hard-deleting", () => {
    const source = removeCommandTemplate(names, { userOwned: true });
    expect(source).toContain(".delete()");
    expect(source).toContain("repo.save");
  });

  it("composes the single-entity remove inside reset", () => {
    expect(resetCommandTemplate(names, { userOwned: true })).toContain(
      `Remove${names.entity}Command`,
    );
  });
});

describe("query templates", () => {
  it("returns the schema-derived output type from each handler", () => {
    const opts = { userOwned: true };
    expect(getByIdQueryTemplate(names, opts)).toContain(
      "Promise<GetVehicleByIdOutput>",
    );
    expect(listQueryTemplate(names, opts)).toContain(
      "Promise<GetVehiclesOutput>",
    );
  });

  it("404s on a tombstoned entity fetched by id", () => {
    const source = getByIdQueryTemplate(names, { userOwned: true });
    expect(source).toContain("NotFoundError");
    expect(source).toContain("snapshot.deleted");
  });

  it("emits a list schema as an array of the item shape", () => {
    expect(listSchemaTemplate(names)).toContain("z.array(");
  });

  it("annotates the monetary field as eur", () => {
    expect(getByIdSchemaTemplate(names)).toContain('.describe("in eur")');
  });
});

describe("module boundary templates", () => {
  it("declares one public interface carrying all six operations", () => {
    const source = moduleInterfaceTemplate(names, { userOwned: true });
    expect(source).toContain("export interface VehiclesModule");
    for (const method of [
      "listVehicles",
      "findVehicle",
      "addVehicle",
      "editVehicle",
      "removeVehicle",
      "resetVehicles",
    ])
      expect(source).toContain(method);
  });

  it("constructs one shared repo in the factory", () => {
    const source = moduleImplTemplate(names, { userOwned: true });
    expect(source).toContain("export function createVehiclesModule");
    expect(source).toContain("new VehiclesRepository({ db: deps.db })");
  });

  it("exports only the boundary surface from index", () => {
    const source = indexTemplate(names);
    expect(source).toContain("VehiclesModule");
    expect(source).not.toContain("Serializer");
    expect(source).not.toContain("implementations/");
    expect(source).not.toContain("DAO");
  });
});

describe("persistence templates", () => {
  it("keys a user-owned table on userSub and id", () => {
    const source = tableTemplate(names, { userOwned: true });
    expect(source).toContain('pk: "userSub"');
    expect(source).toContain('sk: "id"');
    expect(source).toContain("VEHICLES_TABLE_NAME");
  });

  it("writes the Row out field by field without importing the entity", () => {
    const source = tableTemplate(names, { userOwned: true });
    expect(source).toContain("export type VehicleRow = {\n  userSub: string;\n  id: string;");
    expect(source).toContain('import type { Currency } from "px-const";');
    expect(source).not.toContain("DAO");
    expect(source).not.toContain("hono-apps/modules");
    expect(source).not.toContain("&");
  });

  it("keys a non-user-owned table on id with no sort key", () => {
    const source = tableTemplate(names, { userOwned: false });
    expect(source).toContain('pk: "id"');
    expect(source).not.toContain("sk:");
    expect(source).not.toContain("userSub");
  });

  it("filters tombstones on both reads unless includeDeleted is set", () => {
    const source = dynamoRepoTemplate(names, { userOwned: true });
    expect(source.match(/includeDeleted \|\| !/g)).toHaveLength(2);
  });

  it("scans when there is no partition key to query on", () => {
    const source = dynamoRepoTemplate(names, { userOwned: false });
    expect(source).toContain(".scan()");
    expect(source).not.toContain(".ascending()");
  });

  it("queries and orders when user-owned", () => {
    const source = dynamoRepoTemplate(names, { userOwned: true });
    expect(source).toContain(".ascending()");
    expect(source).not.toContain(".scan()");
  });

  it("converts only through the serializer", () => {
    const source = dynamoRepoTemplate(names, { userOwned: true });
    expect(source).toContain("VehiclesSerializer.fromRow(row)");
    expect(source).toContain("VehiclesSerializer.toRow(vehicle, userId)");
    expect(source).not.toContain("DAO");
  });

  it("restamps last_update on every save", () => {
    const source = dynamoRepoTemplate(names, { userOwned: true });
    expect(source).toContain("touch(new Date().toISOString())");
  });
});

describe("generated test templates", () => {
  it("asserts create sets a prefixed id, deleted false, equal timestamps", () => {
    const source = entityTestTemplate(names);
    expect(source).toContain("veh_");
    expect(source).toContain("deleted).toBe(false)");
    expect(source).toContain("created_at");
  });

  it("asserts a Row round-trip", () => {
    const source = serializerTestTemplate(names, { userOwned: true });
    expect(source).toContain("VehiclesSerializer.toRow");
    expect(source).toContain("VehiclesSerializer.fromRow");
    expect(source).not.toContain("DAO");
  });
});

describe("routesTemplate", () => {
  const source = routesTemplate(names, { userOwned: true });

  it("exposes the command bus and both query handlers", () => {
    expect(source).toContain("Routes.post(");
    expect(source.match(/Routes\.get\(/g)).toHaveLength(2);
  });

  it("validates each GET response against its output schema", () => {
    expect(source).toContain("getVehiclesOutputSchema");
    expect(source).toContain("getVehicleByIdOutputSchema");
    expect(source).toContain("validateResponse");
  });
});
