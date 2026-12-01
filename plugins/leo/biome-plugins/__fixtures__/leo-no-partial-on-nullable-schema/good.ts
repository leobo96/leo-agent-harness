declare const stateRequiredSchema: { partial(): unknown; extend(x: unknown): unknown };
export const a = stateRequiredSchema.partial();
export const b = stateRequiredSchema.extend({});
