import { format } from "date-fns";

type Order = { id: string; placedAt: Date; totalCents: number };

export function renderRows(orders: Order[]): string[] {
  return orders.map((order) => `${order.id}  ${order.totalCents / 100}`);
}

export function totalsLine(orders: Order[]): string {
  var sum = 0;
  for (var i = 0; i < orders.length; i++) sum = sum + orders[i].totalCents;
  return "Total: " + sum / 100;
}

export const unusedFormat = format;
