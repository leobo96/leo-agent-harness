export const doubled = (items: number[]) => items.map((item) => item * 2);
export function firstNegative(items: number[]) {
  for (const [index, item] of items.entries()) {
    if (item < 0) return index;
  }
  return -1;
}
export async function sendAll(items: string[], send: (item: string) => Promise<void>) {
  for (const item of items) await send(item);
}
export async function collect(pages: AsyncIterable<number>) {
  const out: number[] = [];
  for await (const page of pages) out.push(page);
  return out;
}
export async function retry(send: (attempt: number) => Promise<boolean>) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    if (await send(attempt)) return attempt;
  }
  return 0;
}
export function parse(line: string) {
  const cells: string[] = [];
  for (let index = 0; index < line.length; index++) {
    if (line[index] === "\\") index++;
    cells.push(line[index]);
  }
  return cells;
}

export const notify = (listeners: readonly (() => void)[]) => {
  for (const listener of listeners) {
    listener();
  }
};
