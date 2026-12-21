import { expect, test } from "@playwright/test";
test("open the program directly, run and close back to manual play", async ({ page }) => {
  await page.goto("/#/machine/code");
  await expect(page.locator("[data-arcade-program]")).toBeVisible();
  await page
    .locator("[data-arcade-program]")
    .getByRole("button", { name: "Run", exact: true })
    .click();
  await expect(page.locator("[data-pixel-victory]")).toBeVisible({ timeout: 12000 });
  await page.locator("[data-missions]").getByRole("button", { name: "Close" }).click();
  await expect(page).toHaveURL(/#\/machine\/play$/);
  await expect(page.locator("[data-arcade-program]")).toHaveCount(0);
});
test("a puzzle can go to 3D and back without losing its place", async ({ page }) => {
  await page.goto("/#/machine/not");
  const toggle = page.locator("[data-view-toggle]");
  await toggle.click();
  await expect(page.locator(".scene3d-gl canvas")).toBeVisible({ timeout: 30000 });
  await toggle.click();
  await expect(page.locator("svg.canvas")).toBeVisible();
  await expect(page.locator(".cs-spec-title")).toHaveText("NOT from NAND");
});
