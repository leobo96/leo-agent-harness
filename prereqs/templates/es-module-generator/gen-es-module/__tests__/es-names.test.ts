import { describe, expect, it } from "vitest";
import { deriveEsNames } from "../es-names";

describe("deriveEsNames", () => {
  it("derives the subdomain, module and agType from a plural name", () => {
    expect(deriveEsNames({ name: "checking-accounts" })).toEqual({
      plural: "checking-accounts",
      pluralPascal: "CheckingAccounts",
      pluralCamel: "checkingAccounts",
      name: "checking-account",
      entity: "CheckingAccount",
      entityCamel: "checkingAccount",
      agType: "checking_account",
      code: "che",
    });
  });

  it("takes the id prefix and entity overrides", () => {
    const names = deriveEsNames({
      name: "savings-accounts",
      prefix: "svgacc",
      entity: "SavingsAccount",
    });

    expect(names.code).toBe("svgacc");
    expect(names.entity).toBe("SavingsAccount");
  });

  it("rejects a name that is not kebab-case", () => {
    expect(() => deriveEsNames({ name: "CheckingAccounts" })).toThrow(
      /kebab-case/,
    );
  });
});
