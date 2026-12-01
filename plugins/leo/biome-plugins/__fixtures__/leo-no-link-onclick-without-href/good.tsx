declare const Link: (p: { children?: unknown; onClick?: () => void; href?: string }) => null;
export const a = <Link href="/x" onClick={() => {}}>go</Link>;
export const b = <Link href="/x">go</Link>;
export const c = <button onClick={() => {}}>go</button>;
