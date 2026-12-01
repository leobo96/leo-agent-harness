import { describe, expect, it } from "vitest";
import { deriveNames } from "../derive-names";

describe("deriveNames", () => {
  it("derives every identifier from a simple plural", () => {
    expect(deriveNames({ name: "vehicles" })).toEqual({
      folder: "vehicles",
      entity: "Vehicle",
      entityKebab: "vehicle",
      entityCamel: "vehicle",
      modulePascal: "Vehicles",
      moduleCamel: "vehicles",
      tableEnv: "VEHICLES_TABLE_NAME",
      idPrefix: "veh",
    });
  });

  it("handles multi-word kebab names", () => {
    const names = deriveNames({ name: "rate-cards" });
    expect(names.entity).toBe("RateCard");
    expect(names.modulePascal).toBe("RateCards");
    expect(names.moduleCamel).toBe("rateCards");
    expect(names.tableEnv).toBe("RATE_CARDS_TABLE_NAME");
    expect(names.idPrefix).toBe("rat");
  });

  it.each([
    ["policies", "Policy"],
    ["addresses", "Address"],
    ["taxes", "Tax"],
    ["properties", "Property"],
  ])("singularises the irregular plural %s to %s", (plural, expected) => {
    expect(deriveNames({ name: plural }).entity).toBe(expected);
  });

  it.each([
    ["cash", "Cash"],
    ["data", "Data"],
  ])("leaves the already-singular %s alone", (name, expected) => {
    expect(deriveNames({ name }).entity).toBe(expected);
  });

  // A word whose singular ends in -se is indistinguishable by suffix from a
  // true -es plural; the codebase has more of the former than the latter.
  it.each([
    ["expenses", "Expense"],
    ["licenses", "License"],
    ["leases", "Lease"],
    ["purchases", "Purchase"],
    ["cases", "Case"],
    ["responses", "Response"],
  ])("singularises %s to %s, not the bare stem", (plural, expected) => {
    expect(deriveNames({ name: plural }).entity).toBe(expected);
  });

  it("still strips -es where the singular has no trailing e", () => {
    expect(deriveNames({ name: "buses" }).entity).toBe("Bus");
    expect(deriveNames({ name: "taxes" }).entity).toBe("Tax");
    expect(deriveNames({ name: "addresses" }).entity).toBe("Address");
  });

  it("derives every name part from the override, not the mangled stem", () => {
    const names = deriveNames({ name: "people", entity: "Person" });
    expect(names.entity).toBe("Person");
    expect(names.entityKebab).toBe("person");
    expect(names.entityCamel).toBe("person");
    expect(names.idPrefix).toBe("per");
  });

  it("rejects an entity override that is not a valid class name", () => {
    expect(() => deriveNames({ name: "things", entity: "my-thing" })).toThrow(
      /PascalCase/,
    );
  });

  it("rejects a prefix that is not lowercase letters", () => {
    expect(() => deriveNames({ name: "things", prefix: "--routes" })).toThrow(
      /prefix/,
    );
  });

  it("takes an explicit entity override", () => {
    expect(deriveNames({ name: "people", entity: "Person" }).entity).toBe(
      "Person",
    );
  });

  it("takes an explicit prefix override", () => {
    expect(deriveNames({ name: "vehicles", prefix: "vcl" }).idPrefix).toBe(
      "vcl",
    );
  });

  it("rejects a name that is not kebab-case", () => {
    expect(() => deriveNames({ name: "RateCards" })).toThrow(/kebab-case/);
  });
});
