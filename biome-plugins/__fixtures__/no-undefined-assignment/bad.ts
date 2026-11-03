declare const x: number | null;
declare const flag: boolean;
export const a = { k: undefined };
export const b = { k: x ?? undefined };
export const c = { k: flag ? 1 : undefined };
