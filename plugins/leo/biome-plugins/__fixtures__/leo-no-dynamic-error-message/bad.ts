declare const id: string;
export const a = new Error(`missing ${id}`);
export const b = new TypeError("missing " + id);
