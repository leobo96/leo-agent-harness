export const total = (items: number[]) => items.reduce((sum, item) => sum + item, 0);
export function firstNegative(items: number[]) {
  for (const [index, item] of items.entries()) {
    if (item < 0) return index;
  }
  return -1;
}
export async function sendAll(items: string[], send: (item: string) => Promise<void>) {
  for (const item of items) await send(item);
}
export const keys = (record: Record<string, number>) => {
  const out: string[] = [];
  for (const key in record) out.push(key);
  return out;
};
export async function inBatches(items: string[], size: number, send: (batch: string[]) => Promise<void>) {
  let start = 0;
  while (start < items.length) {
    await send(items.slice(start, start + size));
    start += size;
  }
}
