import { expect, test } from "@playwright/test";

test("boots each lazy route without preloading the Studio editor on Home", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440x900", "route loading is viewport independent");

  await page.goto("/");
  await expect(page.locator("[data-home-page]")).toBeVisible();
  const homeResources = await page.evaluate(() => performance.getEntriesByType("resource").map(({ name }) => name));
  expect(homeResources.some((name) => /ProjectPage-[^/]+\.js/.test(name))).toBe(false);

  await page.goto("/quiz");
  await expect(page.locator("[data-quiz-page]")).toBeVisible();

  await page.goto("/analytics");
  await expect(page.locator("[data-analytics-page]")).toBeVisible();

  await page.goto("/");
  const welcome = page.locator("[data-first-run]");
  if (await welcome.isVisible()) await page.locator("[data-welcome-browse]").click();
  await page.locator("[data-home-blank]").click();
  await expect(page.locator("[data-component-count]")).toHaveAttribute("data-hydration-state", "ready");
  const studioResources = await page.evaluate(() => performance.getEntriesByType("resource").map(({ name }) => name));
  expect(studioResources.some((name) => /ProjectPage-[^/]+\.js/.test(name))).toBe(true);
});
