declare const router: { push(p: string): void };
declare function save(): void;
declare const Link: (p: { href: string; children?: unknown }) => null;
export const a = <button onClick={() => save()}>a</button>;
export const b = <Link href="/x">b</Link>;
export function go() { router.push("/x"); }
