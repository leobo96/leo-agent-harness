declare function expect(v: unknown): { toHaveBeenCalledWith(...a: unknown[]): void; toHaveBeenNthCalledWith(n: number, ...a: unknown[]): void };
declare const spy: unknown;
expect(spy).toHaveBeenCalledWith(1);
expect(spy).toHaveBeenNthCalledWith(1, 2);
