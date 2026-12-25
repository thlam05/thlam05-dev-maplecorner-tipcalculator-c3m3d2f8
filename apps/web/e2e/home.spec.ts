import { expect, test } from "@playwright/test";

test("home page loads and reaches the API", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "MapleCorner TipCalculator c3m3d2f8" })).toBeVisible();
  await expect(page.getByTestId("api-status")).toHaveText("API: ok");
});
