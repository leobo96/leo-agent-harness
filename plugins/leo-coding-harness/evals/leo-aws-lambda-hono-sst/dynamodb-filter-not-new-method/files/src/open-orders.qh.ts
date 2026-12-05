export class OpenOrdersQueryHandler {
  constructor(private readonly deps: { orders: { list(options: { customerId: string }): Promise<{ id: string; status: string }[]> } }) {}

  async handle(input: { customerId: string }) {
    const orders = await this.deps.orders.list({ customerId: input.customerId });
    return orders.filter((order) => order.status === "open");
  }
}
