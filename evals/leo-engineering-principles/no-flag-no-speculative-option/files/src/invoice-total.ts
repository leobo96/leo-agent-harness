export function invoiceTotalCents(lines: { unitCents: number; quantity: number; vatRate: number }[]): number {
  let total = 0;
  for (const line of lines) {
    total += Math.floor(line.unitCents * line.quantity * (1 + line.vatRate));
  }
  return total;
}
