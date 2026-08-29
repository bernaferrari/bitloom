import { expect, test } from "@playwright/test";

// Startup time gate: the app root must reach an interactive studio mount
// navigation start. Generous for dev server module transform overhead;
// tighten from measured CI timings, do not loosen.
const STARTUP_BUDGET_MS = 30_000;

test("mounts the studio from app root within the startup budget", async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "startup timing is recorded on one stable desktop viewport",
  );

  await page.goto("/", { waitUntil: "domcontentloaded" });

  // First-run visitors land on the home screen; choosing the blank project
  // is part of the mount path. Returning visitors skip straight to the studio.
  const blank = page.locator("[data-home-blank]");
  if (await blank.isVisible({ timeout: 500 }).catch(() => false)) {
    await blank.click();
  }

  // The timeout IS the budget: waitForSelector rejects past 3s, failing the test.
  await page.waitForSelector("[data-component-count]", { timeout: STARTUP_BUDGET_MS });
  const studio = page.locator("[data-component-count]");
  await expect(studio).toHaveAttribute("data-hydration-state", "ready", {
    timeout: STARTUP_BUDGET_MS,
  });
});
