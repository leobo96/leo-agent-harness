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

export const fillMap = (source: Map<string, number>, target: Map<string, number>) => {
  source.forEach((value, key) => {
    target.set(key, value);
  });
};

export const retry = (max: number) => {
  for (const attempt of Array.from(
    { length: max },
    (_, index) => index + 1,
  )) {
    console.info(attempt);
  }
};

export const collect = (items: readonly string[]) => {
  const out: string[] = [];
  for (const item of items) {
    out.push(item);
  }
  return out;
};
