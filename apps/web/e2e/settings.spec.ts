import { expect, test } from "@playwright/test";
import { openBlankProject } from "./helpers";

test("persists preferences and opens support from settings", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440x900");
  await openBlankProject(page);

  await page.locator("[data-more-menu]").click();
  await page.locator("[data-menu-settings]").click();
  const panel = page.locator("[data-settings-panel]");
  await expect(panel).toBeVisible();

  await page.locator("[data-settings-perf]").click();
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("circuit-studio.perf")))
    .toBe("1");

  const aboutGroup = page
    .locator(".cs-settings-group")
    .filter({ has: page.locator("[data-settings-deck-tip-support-faq]") });
  await aboutGroup.locator(":scope > summary").click();
  await expect(aboutGroup).toHaveAttribute("open", "");
  await page.locator("[data-settings-deck-tip-support-faq]").click();
  await expect(page.locator("[data-settings-support]")).toHaveJSProperty("open", true);
  await expect(page.locator('[data-support-faq="deck"]')).toBeVisible();

  await page.locator("[data-settings-close]").click();
  await expect(panel).toHaveCount(0);
});
