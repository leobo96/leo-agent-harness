declare function expect(v: unknown): { toBe(x: unknown): void; toEqual(x: unknown): void };
expect(1).toBe(1);
expect({}).toEqual({});
