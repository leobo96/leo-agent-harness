import { Hono } from "hono";
import { createMiddleware } from "hono/factory";

export const routes = new Hono().get("/ping", (c) => c.json({ ok: true }));
export const guard = createMiddleware(async (c, next) => {
  c.set("seen", true);
  await next();
});

export const amount = 1;
export function format(value: number) { return value; }
export const ignore = (_: number) => 0;
export const doubled = [1].map((item) => item);
export const { id, label: caption } = { id: 1, label: "x" };
export const [first, ...others] = [1, 2, 3];
export const lookup = { a: 1, B: 2 };
export const read = ({ a: renamed }: { a: number }) => renamed;
export const holder = () => {
  class A { m() { return 1; } }
  function B() { return 2; }
  type C = number;
  interface D { v: C }
  const value: D = { v: 1 };
  return [new A().m(), B(), value];
};
export class Box<T> { get<V>(item: T | V) { return item; } }
export function run() {
  try {
    return 1;
  } catch (error) {
    return [2].map((_, index) => index).length + (error ? 1 : 0);
  }
}
