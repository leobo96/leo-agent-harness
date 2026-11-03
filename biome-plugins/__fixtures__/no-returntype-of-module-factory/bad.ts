declare function createWealthModule(): { a: 1 };
export type WealthModule = ReturnType<typeof createWealthModule>;
