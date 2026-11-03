declare const router: { push(p: string): void; replace(p: string): void };
declare function navigate(p: string): void;
export const a = <button onClick={() => router.push("/x")}>a</button>;
export const b = <button onClick={() => navigate("/x")}>b</button>;
export const c = <button onClick={() => { router.replace("/y"); }}>c</button>;
