export type Invoice = { id: string; totalCents: number; paidAt: string | null };

export function isPaid(invoice: Invoice): boolean {
  return invoice.paidAt != null;
}
