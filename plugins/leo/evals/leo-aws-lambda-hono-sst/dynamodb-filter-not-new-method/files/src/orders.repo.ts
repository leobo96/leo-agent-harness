type Order = { id: string; customerId: string; status: "open" | "paid" | "cancelled"; createdAt: string };

export interface ListOptions {
  customerId: string;
  descending?: boolean;
  filter?: { attribute: string; equals: string };
}

export class OrdersRepository {
  constructor(private readonly db: { query(input: { pk: string; sk?: string; filter?: { attribute: string; equals: string }; descending?: boolean; cursor?: string }): Promise<{ items: Order[]; cursor?: string }> }) {}

  async list(options: ListOptions): Promise<Order[]> {
    const all: Order[] = [];
    let cursor: string | undefined;
    do {
      const page = await this.db.query({ pk: `customer#${options.customerId}`, descending: options.descending ?? true, ...(options.filter && { filter: options.filter }), ...(cursor != null && { cursor }) });
      all.push(...page.items);
      cursor = page.cursor;
    } while (cursor != null);
    return all;
  }
}
