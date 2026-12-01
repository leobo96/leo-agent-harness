export type Order = { id: string; customerId: string; totalCents: number };
export type OrderDao = { id: string; customer: string; cents: number };

export function mapOrderToDao(order: Order): OrderDao {
  return { id: order.id, customer: order.customerId, cents: order.totalCents };
}

export function saveOrder(order: Order, save: (dao: OrderDao) => void): void {
  save(mapOrderToDao(order));
}

export function describeOrder(id: string, customerId: string, totalCents: number): string {
  return `${id} ${customerId} ${totalCents}`;
}

export function logOrder(order: Order): string {
  return describeOrder(order.id, order.customerId, order.totalCents);
}

export const isFree = (order: Order) => order.totalCents === 0;
