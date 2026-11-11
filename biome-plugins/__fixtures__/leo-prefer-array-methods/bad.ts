export function pure(items: number[], record: Record<string, number>) {
  const out: number[] = [];
  for (const item of items) out.push(item * 2);
  for (const key in record) out.push(record[key]);
  for (let index = 0; index < items.length; index++) out.push(items[index]);
  return out;
}
export async function repeat(send: () => Promise<void>) {
  for (const _ of Array.from({ length: 3 })) await send();
}
