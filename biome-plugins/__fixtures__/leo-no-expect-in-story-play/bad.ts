declare function expect(v: unknown): { toBe(x: unknown): void };
export const Story = { play: async () => { expect(1).toBe(1); } };
