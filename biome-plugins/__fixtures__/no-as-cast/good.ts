declare const x: unknown;
export const a = ["a", "b"] as const;
export const b = { k: 1 } as const;
export const c = typeof x === "string" ? x : "";
export const d = x satisfies unknown;
export const e = { k: 1 } as const satisfies Record<string, number>;
export const f = ["a"] as const satisfies readonly string[];
export const g = <const>["a", "b"];
export const h = <T,>(value: T) => value;
