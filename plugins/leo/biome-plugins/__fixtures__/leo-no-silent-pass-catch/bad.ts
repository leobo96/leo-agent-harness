declare const loc: { isVisible(): Promise<boolean>; click(): Promise<void> };
export const a = loc.isVisible().catch(() => false);
export const b = loc.click().catch(() => undefined);
export const c = loc.isVisible().catch(() => true);
