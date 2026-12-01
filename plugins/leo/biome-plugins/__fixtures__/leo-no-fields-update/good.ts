declare const fields: { append(value: unknown): void; update: number };
fields.append({});
export const x = fields.update;
