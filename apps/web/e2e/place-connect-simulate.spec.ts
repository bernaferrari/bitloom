import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openBlankProject, placePart } from "./helpers";

test("creates a project, places and connects an inverter, then simulates", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440x900", "coordinate workflow is covered at the desktop canvas size");
  const { studio, canvas } = await openBlankProject(page);

  await placePart(page, canvas, "C-INPUT", 260, 300);
  await placePart(page, canvas, "C-NOT", 460, 300);
  await placePart(page, canvas, "C-OUTPUT", 660, 300);
  await expect(studio).toHaveAttribute("data-component-count", "3");

  await page.locator('[data-dock-tool="wire"]').click();
  await canvas.click({ position: { x: 322, y: 313 } });
  await canvas.click({ position: { x: 460, y: 313 } });
  await expect(studio).toHaveAttribute("data-wire-count", "1");
  await canvas.click({ position: { x: 514, y: 313 } });
  await canvas.click({ position: { x: 660, y: 313 } });
  await expect(studio).toHaveAttribute("data-wire-count", "2");

  await page.locator("[data-dock-run]").click();
  await expect(studio).toHaveAttribute("data-sim-running", "1");
  await expect(page.locator("[data-studio-crash]")).toHaveCount(0);

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations.map(({ id }) => id)).toEqual([]);
});
