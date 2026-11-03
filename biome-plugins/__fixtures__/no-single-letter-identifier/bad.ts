export const a = 1;
export function f(b: number, ...r: number[]) { return b + r.length; }
export const g = (c: number) => c;
export const h = [1].map(d => d);
export const { x, y: z } = { x: 1, y: 2 };
export const [p, q, ...s] = [1, 2, 3];
export const { ...t } = { k: 1 };
export const withDefault = ({ n = 1 }: { n?: number }) => n;
export const mapped = ({ id: renamed, ...u }: { id: number }) => [renamed, u];
export function k() {
  try {
    return 1;
  } catch (e) {
    return [2].map((i) => i + 1).length + (e ? 1 : 0);
  }
}
