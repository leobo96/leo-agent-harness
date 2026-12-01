import { describe, expect, it } from "vitest";
import { invoiceTotalCents } from "./invoice-total";

describe("invoiceTotalCents", () => {
  it("rounds each line down", () => {
    expect(invoiceTotalCents([{ unitCents: 335, quantity: 1, vatRate: 0.22 }])).toBe(408);
  });
});
