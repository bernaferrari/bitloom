import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";

async function placePart(page: Page, canvas: Locator, typeId: string, x: number, y: number) {
  const studio = page.locator("[data-component-count]");
  const before = Number(await studio.getAttribute("data-component-count"));
  await page.locator(`[data-place-id="${typeId}"]`).click();
  await canvas.click({ position: { x, y } });
  await expect(studio).toHaveAttribute("data-component-count", String(before + 1));
  await page.waitForTimeout(300);
}

test("creates a project, places and connects an inverter, then simulates", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.goto("/");

  const welcome = page.locator("[data-first-run]");
  if (await welcome.isVisible()) await page.locator("[data-welcome-browse]").click();
  await page.locator("[data-home-blank]").click();

  const studio = page.locator("[data-component-count]");
  const canvas = page.locator("canvas.circuit-canvas");
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await expect(canvas).toBeVisible();
  const keyboardTipDismiss = page.locator("[data-keyboard-tip-dismiss]");
  if (await keyboardTipDismiss.isVisible()) await keyboardTipDismiss.click();

  await placePart(page, canvas, "C-INPUT", 260, 300);
  await placePart(page, canvas, "C-NOT", 460, 300);
  await placePart(page, canvas, "C-OUTPUT", 660, 300);
  await expect(studio).toHaveAttribute("data-component-count", "3");

  await page.locator('[data-dock-tool="wire"]').click();
  await canvas.click({ position: { x: 287, y: 313 } });
  await canvas.click({ position: { x: 460, y: 313 } });
  await canvas.click({ position: { x: 498, y: 313 } });
  await canvas.click({ position: { x: 660, y: 313 } });
  await expect(studio).toHaveAttribute("data-wire-count", "2");

  await page.locator("[data-dock-run]").click();
  await expect(studio).toHaveAttribute("data-sim-running", "1");
  await expect(page.locator("[data-studio-crash]")).toHaveCount(0);

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations.map(({ id }) => id)).toEqual([]);
});
