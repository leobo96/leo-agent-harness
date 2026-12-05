test("settings saves and shows the list", async ({ page }) => {
  await page.goto("/settings");
  await page.locator(".save").first().click();
  await page.waitForTimeout(3000);
  await expect(page.getByText("Saved")).toBeVisible();
  await expect(page.getByRole("list")).toBeVisible();
});
