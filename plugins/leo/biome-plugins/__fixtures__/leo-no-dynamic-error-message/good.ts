declare const id: string;
export const a = new Error("missing", { cause: id });
export const b = new Error(`static template`);
export const c = new Error("static");
