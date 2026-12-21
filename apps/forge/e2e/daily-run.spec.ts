import { test, expect } from "@playwright/test";
import { shortestRoute, startRun } from "../src/game/pixelRun";
import { unpackCartridge } from "../src/game/cartridge";

test("solve, program and restore today's board separately from the campaign", async ({ page }) => {
  await page.goto("/#/machine/play");
  await page.locator("[data-daily-start]").click();
  const daily = page.locator("[data-daily-run]");
  const days = daily.locator("button");
  await expect(days).toHaveCount(7);
  await expect(page).toHaveURL(/play\/\d{45}$/);
  const today = page.url();
  const map = unpackCartridge(today.slice(-45))!.join("");
  const route = shortestRoute(startRun(0, [map]), [map])!;
  for (const key of route) await page.locator('[data-handheld-key="' + key + '"]').click();
  await expect(page.locator("[data-pixel-victory]")).toBeVisible();
  await expect(days.first()).toContainText("★");
  await page.locator("[data-record]").click();
  await page
    .locator("[data-arcade-program]")
    .getByRole("button", { name: "Run", exact: true })
    .click();
  await expect(page.locator("[data-pixel-victory]")).toBeVisible({ timeout: 12000 });
  await page.locator("[data-missions]").getByRole("button", { name: "Close", exact: true }).click();
  await expect(daily.locator("small")).toHaveText(/CPU \d+ instructions/);
  await days.nth(1).click();
  await expect(days.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-pixel-victory]")).toHaveCount(0);
  await page.goto(today);
  await page.reload();
  await expect(days.first()).toContainText("★");
  await expect(daily.locator("small")).toHaveText(/CPU \d+ instructions/);
  await page.getByRole("button", { name: "Pixel Run · 1–8" }).click();
  await expect(page.locator("[data-missions]")).toContainText("Boards cleared · 0/8");
  await expect(page.locator("[data-tracks] button")).toHaveCount(8);
});
