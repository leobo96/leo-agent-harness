import type { Order } from "./order.schema";

type OrderRecord = { id: string; customerId: string; totalCents: number; note?: string; closedAt?: string };

export class GetOrderQueryHandler {
  constructor(private readonly deps: { orders: { find(id: string): Promise<OrderRecord | undefined> } }) {}

  async handle(input: { id: string }): Promise<Order | undefined> {
    const record = await this.deps.orders.find(input.id);
    if (record == null) return undefined;
    return {
      id: record.id,
      customerId: record.customerId,
      totalCents: record.totalCents,
      note: record.note ?? null,
    };
  }
}
