declare const x: number | null;
export const a = { k: 1, ...(x != null && { key: x }) };
export const b = { k: x ?? 0 };
export function f(): undefined { return undefined; }
