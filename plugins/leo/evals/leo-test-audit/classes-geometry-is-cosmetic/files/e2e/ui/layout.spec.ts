test("header is 64px tall", async ({ page }) => {
  await page.goto("/");
  const box = await page.getByRole("banner").boundingBox();
  expect(box?.height).toBe(64);
});
