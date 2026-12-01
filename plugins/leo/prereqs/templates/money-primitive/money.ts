// Serves typescript-core: money is integer minor units, never float math; totals pivot through one conversion.

// TODO(ask): the repo's currency list (import its shared constant instead of this alias).
export type Currency = string;

// TODO(ask): minor units per major unit; 100 fits EUR/USD, not JPY (1) or KWD (1000).
const MINOR_PER_MAJOR = 100;

/** Round half away from zero, so a reversal mirrors its earning exactly. */
function roundHalfAwayFromZero(value: number): number {
  // toPrecision(15) drops binary noise first: 1.005 * 100 is 100.49999999999999, not a tie.
  const magnitude = Math.round(Math.abs(Number(value.toPrecision(15))));
  return value < 0 && magnitude > 0 ? -magnitude : magnitude;
}

export class Money {
  private constructor(
    private readonly minor: number,
    readonly currency: Currency,
  ) {}

  static ofMinor(minor: number, currency: Currency): Money {
    if (!Number.isInteger(minor)) {
      throw new Error("Money minor units must be an integer");
    }
    return new Money(minor, currency);
  }

  static ofMajor(major: number, currency: Currency): Money {
    return new Money(roundHalfAwayFromZero(major * MINOR_PER_MAJOR), currency);
  }

  /** Total across rows of possibly mixed currency; `convert` is the single pivot. */
  static total(
    items: readonly Money[],
    target: Currency,
    convert: (money: Money, target: Currency) => Money,
  ): Money {
    return items.reduce(
      (acc, item) => acc.add(item.currency === target ? item : convert(item, target)),
      new Money(0, target),
    );
  }

  /** Only for two amounts an invariant pins to one currency. */
  add(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.minor + other.minor, this.currency);
  }

  subtract(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.minor - other.minor, this.currency);
  }

  multiply(factor: number): Money {
    return new Money(roundHalfAwayFromZero(this.minor * factor), this.currency);
  }

  toMinor(): number {
    return this.minor;
  }

  toMajor(): number {
    return this.minor / MINOR_PER_MAJOR;
  }

  private assertSameCurrency(other: Money): void {
    if (other.currency !== this.currency) {
      throw new Error("Cannot combine different currencies");
    }
  }
}
