declare const loc: { isVisible(): Promise<boolean> };
export const a = loc.isVisible().catch((error) => { throw error; });
export const b = loc.isVisible().catch(() => 5);
export const c = loc.isVisible().then(() => true);
