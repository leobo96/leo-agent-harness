import { describe, expect, it } from "vitest";
import { buildUpdateExpression, removeUndefinedDeep } from "./update-expression";

describe("buildUpdateExpression", () => {
  it("builds a single set clause with positional aliases", () => {
    expect(buildUpdateExpression({ a: 1 })).toEqual({
      ExpressionAttributeNames: { "#f0": "a" },
      ExpressionAttributeValues: { ":v0": 1 },
      UpdateExpression: "set #f0 = :v0",
    });
  });

  it("aliases long names that share a prefix without collision", () => {
    const parts = buildUpdateExpression({ accountOwnerName: "x", accountOwnerEmail: "y" });
    expect(parts.UpdateExpression).toBe("set #f0 = :v0, #f1 = :v1");
    expect(parts.ExpressionAttributeNames).toEqual({
      "#f0": "accountOwnerName",
      "#f1": "accountOwnerEmail",
    });
  });

  it("skips the key attribute", () => {
    const parts = buildUpdateExpression({ id: "k", a: 1 }, { skipKey: "id" });
    expect(parts.ExpressionAttributeNames).toEqual({ "#f0": "a" });
    expect(parts.ExpressionAttributeValues).toEqual({ ":v0": 1 });
  });

  it("adds a remove clause and keeps names without values for removal-only updates", () => {
    const parts = buildUpdateExpression({}, { remove: ["old", "legacy"] });
    expect(parts).toEqual({
      ExpressionAttributeNames: { "#r0": "old", "#r1": "legacy" },
      UpdateExpression: "remove #r0, #r1",
    });
    expect("ExpressionAttributeValues" in parts).toBe(false);
  });

  it("combines set and remove", () => {
    const parts = buildUpdateExpression({ a: 1 }, { remove: ["b"] });
    expect(parts.UpdateExpression).toBe("set #f0 = :v0 remove #r0");
  });

  it("does not remove the skipped key", () => {
    const parts = buildUpdateExpression({ a: 1 }, { skipKey: "id", remove: ["id", "b"] });
    expect(parts.ExpressionAttributeNames).toEqual({ "#f0": "a", "#r0": "b" });
  });

  it("throws when there is nothing to update", () => {
    expect(() => buildUpdateExpression({})).toThrow("no fields to update");
    expect(() => buildUpdateExpression({ id: "k" }, { skipKey: "id" })).toThrow(
      "no fields to update",
    );
  });
});

describe("removeUndefinedDeep", () => {
  it("drops undefined at every depth and objects emptied by that", () => {
    expect(
      removeUndefinedDeep({
        a: 1,
        b: undefined,
        c: { d: undefined, e: { f: undefined } },
        g: { h: 2 },
        list: [{ i: undefined, j: 3 }, undefined],
      }),
    ).toEqual({ a: 1, g: { h: 2 }, list: [{ j: 3 }] });
  });

  it("keeps null, zero, empty string and false", () => {
    expect(removeUndefinedDeep({ a: null, b: 0, c: "", d: false })).toEqual({
      a: null,
      b: 0,
      c: "",
      d: false,
    });
  });

  it("returns an empty object when everything is pruned", () => {
    expect(removeUndefinedDeep({ a: undefined, b: { c: undefined } })).toEqual({});
  });
});
