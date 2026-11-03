declare const Link: (p: { children?: unknown; onClick?: () => void; href?: string }) => null;
export const a = <Link onClick={() => {}}>go</Link>;
