import { expect, test } from "@playwright/test";
import { openBlankProject, placePartAtWorld } from "./helpers";

test("chosen canvas appearance survives reload without losing the document", async ({ page }) => {
  const { studio } = await openBlankProject(page, { reducedMotion: true });
  await placePartAtWorld(page, "C-DFF", 340, 300);
  await page.locator("[data-more-menu]").click();
  await page.getByRole("menuitem", { name: "Use light theme", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(studio).toHaveAttribute("data-document-persisted", "true");
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(studio).toHaveAttribute("data-component-count", "1");
  await page.locator("[data-more-menu]").click();
  await page.getByRole("menuitem", { name: "Use dark theme", exact: true }).click();
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
