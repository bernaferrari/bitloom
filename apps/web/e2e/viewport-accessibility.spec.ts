import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openBlankProject } from "./helpers";

test("boots with reduced motion and records viewport accessibility", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { studio } = await openBlankProject(page, { reducedMotion: true });
  await expect(studio).toHaveAttribute("data-reduce-motion", "true");
  await expect(page.locator("[data-studio-crash]")).toHaveCount(0);

  const accessibility = await new AxeBuilder({ page }).analyze();
  await testInfo.attach("axe-report", {
    body: Buffer.from(JSON.stringify(accessibility, null, 2)),
    contentType: "application/json",
  });
  expect(accessibility.violations.map(({ id }) => id)).toEqual([]);
  await testInfo.attach("studio-screenshot", {
    body: await page.screenshot({ fullPage: true }),
    contentType: "image/png",
  });
});
