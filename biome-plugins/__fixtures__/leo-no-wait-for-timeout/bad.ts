declare const page: { waitForTimeout(ms: number): Promise<void> };
await page.waitForTimeout(500);
