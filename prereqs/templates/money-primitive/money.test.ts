import { describe, expect, it } from "vitest";
import { Money } from "./money";

describe("Money", () => {
  it("adds major amounts without float drift", () => {
    expect(Money.ofMajor(0.1, "EUR").add(Money.ofMajor(0.2, "EUR")).toMinor()).toBe(30);
  });

  it("builds from minor units and rejects fractions", () => {
    expect(Money.ofMinor(1234, "EUR").toMajor()).toBe(12.34);
    expect(() => Money.ofMinor(1.5, "EUR")).toThrow("integer");
  });

  it("rounds half away from zero, mirroring a reversal", () => {
    expect(Money.ofMajor(0.005, "EUR").toMinor()).toBe(1);
    expect(Money.ofMajor(-0.005, "EUR").toMinor()).toBe(-1);
    expect(Money.ofMajor(1.005, "EUR").toMinor()).toBe(101);
    expect(Money.ofMajor(-1.005, "EUR").toMinor()).toBe(-101);
    expect(Money.ofMajor(8.345, "EUR").toMinor()).toBe(835);
  });

  it("never yields negative zero", () => {
    expect(Object.is(Money.ofMajor(-0.001, "EUR").toMinor(), 0)).toBe(true);
    expect(Object.is(Money.ofMinor(5, "EUR").multiply(-0.0001).toMinor(), 0)).toBe(true);
  });

  it("subtracts and multiplies with rounding", () => {
    expect(Money.ofMinor(1000, "EUR").subtract(Money.ofMinor(1, "EUR")).toMinor()).toBe(999);
    expect(Money.ofMinor(1000, "EUR").multiply(0.333).toMinor()).toBe(333);
    expect(Money.ofMinor(5, "EUR").multiply(0.5).toMinor()).toBe(3);
    expect(Money.ofMinor(-5, "EUR").multiply(0.5).toMinor()).toBe(-3);
  });

  it("refuses to combine different currencies", () => {
    expect(() => Money.ofMinor(1, "EUR").add(Money.ofMinor(1, "USD"))).toThrow("different currencies");
    expect(() => Money.ofMinor(1, "EUR").subtract(Money.ofMinor(1, "USD"))).toThrow("different currencies");
  });

  it("totals mixed currencies through the single convert pivot", () => {
    const rates: Record<string, number> = { USD: 0.5 };
    const convert = (money: Money, target: string) =>
      Money.ofMinor(Math.round(money.toMinor() * (rates[money.currency] ?? 1)), target);
    const total = Money.total(
      [Money.ofMinor(1000, "EUR"), Money.ofMinor(1000, "USD")],
      "EUR",
      convert,
    );
    expect(total.toMinor()).toBe(1500);
    expect(total.currency).toBe("EUR");
  });

  it("does not convert rows already in the target currency, and totals empty to zero", () => {
    const convert = () => {
      throw new Error("must not convert");
    };
    expect(Money.total([Money.ofMinor(7, "EUR")], "EUR", convert).toMinor()).toBe(7);
    expect(Money.total([], "EUR", convert).toMinor()).toBe(0);
  });

  it("is immutable", () => {
    const base = Money.ofMinor(100, "EUR");
    base.add(Money.ofMinor(1, "EUR"));
    expect(base.toMinor()).toBe(100);
  });
});
