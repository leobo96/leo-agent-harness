declare function expect(v: unknown): { toBe(x: unknown): void };
declare function click(): Promise<void>;
export const Story = { play: async () => { await click(); } };
export const other = { run: () => { expect(1).toBe(1); } };
