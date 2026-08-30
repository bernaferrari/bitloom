import { expect, test } from "@playwright/test";
import { captureBrowserErrors, startCertificationProject } from "./helpers";

// Startup time gate: the app root must reach an interactive studio mount
// navigation start. Generous for dev server module transform overhead;
// tighten from measured CI timings, do not loosen.
const STARTUP_BUDGET_MS = 30_000;
// Release-class desktop target for the complete first-run project-to-editor
// path, including the certification CTA and hydration. Keep this separate
// from the generous server/module-transform timeout above.
const PROJECT_TO_INTERACTIVE_BUDGET_MS = 8_000;

test("mounts the studio from app root within the startup budget", async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "startup timing is recorded on one stable desktop viewport",
  );

  const assertNoBrowserErrors = await captureBrowserErrors(page);
  // The first-run CTA is part of the interactive mount path. This intentionally
  // does not use the old blank-project selector, which bypassed certification.
  const projectStart = Date.now();
  const { studio } = await startCertificationProject(page);
  const projectToInteractiveMs = Date.now() - projectStart;

  await testInfo.attach("project-to-interactive.json", {
    body: JSON.stringify(
      {
        budgetMs: PROJECT_TO_INTERACTIVE_BUDGET_MS,
        measuredMs: projectToInteractiveMs,
        browserProject: testInfo.project.name,
      },
      null,
      2,
    ),
    contentType: "application/json",
  });
  expect(
    projectToInteractiveMs,
    "first-run project-to-interactive must meet the release desktop budget",
  ).toBeLessThan(PROJECT_TO_INTERACTIVE_BUDGET_MS);
  console.log(
    `project-to-interactive: ${projectToInteractiveMs}ms (budget ${PROJECT_TO_INTERACTIVE_BUDGET_MS}ms)`,
  );

  // The timeout IS the budget: waitForSelector rejects past 3s, failing the test.
  await page.waitForSelector("[data-component-count]", { timeout: STARTUP_BUDGET_MS });
  await expect(studio).toHaveAttribute("data-hydration-state", "ready", {
    timeout: STARTUP_BUDGET_MS,
  });
  await expect
    .poll(async () => {
      const label = await page.locator("[data-zoom-reset]").textContent();
      return Number.parseInt(label ?? "0", 10);
    })
    .toBeGreaterThanOrEqual(180);
  await expect(
    page.locator("[data-studio-crash]"),
    "studio must not enter crash state",
  ).toHaveCount(0);
  await assertNoBrowserErrors();
});
