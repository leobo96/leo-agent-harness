declare const page: { waitForLoadState(state: string): Promise<void> };
await page.waitForLoadState("networkidle");
