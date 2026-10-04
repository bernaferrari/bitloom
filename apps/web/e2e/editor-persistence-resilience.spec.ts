import { expect, test } from "@playwright/test";
import { captureBrowserErrors, openBlankProject, primaryShortcut } from "./helpers";

test("immediate reload keeps fresh circuit edits and intentional empty edits", async ({ page }) => {
  const checkErrors = await captureBrowserErrors(page);
  const { studio, canvas } = await openBlankProject(page, { reducedMotion: true });
  await page.getByRole("button", { name: "Place starter circuit", exact: true }).click();
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-wire-count", "2");
  await canvas.focus();
  await primaryShortcut(page, "a");
  await canvas.press("Delete");
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await expect(studio).toHaveAttribute("data-wire-count", "0");
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await expect(studio).toHaveAttribute("data-wire-count", "0");
  await checkErrors();
});
