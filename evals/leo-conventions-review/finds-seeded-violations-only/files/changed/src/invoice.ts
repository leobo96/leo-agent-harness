export type Invoice = { id: string; totalCents: number };
export type Receipt = { uuid: string; invoiceId: string };
export const taxCents = (totalCents: number) => Math.round(totalCents * 0.22);
