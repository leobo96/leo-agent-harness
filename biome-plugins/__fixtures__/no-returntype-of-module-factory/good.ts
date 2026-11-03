declare function createWealthModule(): WealthModule;
declare function helper(): number;
export interface WealthModule { a: 1 }
export type Helper = ReturnType<typeof helper>;
