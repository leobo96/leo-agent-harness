## playwright-mock-api
- **required-by**: testing, "The UI suite mocks everything external; mocking belongs to the network layer".
- **why**: host-agnostic route mocks plus wire-payload capture, so specs never need a real backend or an in-hook mock toggle.
- **detection**: `$G 'export async function mockApi' --include='*.ts' .` (skip when no Playwright: `grep -l '@playwright/test' package.json`).
- **kind** test-double · **mode** AUTO
- **template**: `templates/playwright-mock-api/mock-api.ts` (+ `mock-api.test.ts`)
- **Adapt**: `interceptCommand` assumes a `{ command, data }` POST body; change the discriminator key if the repo's bus differs.
- **Where to place**: default `e2e/_fixtures/` beside the shared page objects; same folder for every suite (no cross-folder reach-in).
- **How to implement**: 1. Copy. 2. Import from specs. 3. Add per-endpoint typed body fixtures beside the hooks.
- **Usage**:
```ts
await mockApi(page, [{ url: endpoints.getOrders, body: ordersMock }]);
const captured = await interceptCommand(page, /\/orders\/commands/, "create-order");
await page.getByRole("button", { name: "Save" }).click();
await expect.poll(() => captured.payload?.command).toBe("create-order");
```
- **Verify**: `tsc --noEmit` over the e2e folder, `vitest run mock-api` (pure parts), then one Playwright spec using `mockApi` for the real browser path.
- **Verification status**: pure parts tested (vitest 5.0.5 with a stub `Page`: `toRoutePattern` host/localhost/escaping/empty, `mockApi` method fallback/status/headers/delay/holdUntil, `interceptCommand` capture/ignore/non-POST) and type-checked against `@playwright/test`; NOT run in a real browser, so matching against live requests is unverified.
