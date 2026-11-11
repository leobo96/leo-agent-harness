export function total(items: number[]) {
  let sum = 0;
  for (let index = 0; index < items.length; index++) {
    sum += items[index];
  }
  return sum;
}
export function backwards(items: string[]) {
  const out: string[] = [];
  for (let index = items.length - 1; index >= 0; index--) out.push(items[index]);
  return out;
}
export async function inBatches(items: string[], size: number, send: (batch: string[]) => Promise<void>) {
  for (let start = 0; start < items.length; start += size) {
    await send(items.slice(start, start + size));
  }
}
