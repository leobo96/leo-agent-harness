declare const x: unknown;
interface Foo { a: 1 }
export const a = x as string;
export const b = x as unknown as number;
export const c = x as never;
export const d = x as any;
export const e = <string>x;
export const f = <Foo>x;
export const g = (x as { y: number }).y;
export const h = x as typeof x;
export function i() { return x as Foo; }
