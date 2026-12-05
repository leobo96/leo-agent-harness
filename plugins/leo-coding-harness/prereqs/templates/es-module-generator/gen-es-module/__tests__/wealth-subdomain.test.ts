import { describe, expect, it } from "vitest";
import { addWealthSubdomain } from "../wealth-subdomain";

const SOURCE = `export type WealthSubdomain =
  | "liabilities"
  | "savings_account";

export type Other = string;
`;

describe("addWealthSubdomain", () => {
  it("appends a new member to the union", () => {
    const { source, added } = addWealthSubdomain(SOURCE, "checking_account");

    expect(added).toBe(true);
    expect(source).toContain(
      `  | "savings_account"\n  | "checking_account";`,
    );
    expect(source).toContain("export type Other = string;");
  });

  it("leaves an existing member alone", () => {
    expect(addWealthSubdomain(SOURCE, "savings_account")).toEqual({
      source: SOURCE,
      added: false,
    });
  });

  it("fails loudly when the union is missing", () => {
    expect(() => addWealthSubdomain("export {};", "x")).toThrow(/not found/);
  });
});
