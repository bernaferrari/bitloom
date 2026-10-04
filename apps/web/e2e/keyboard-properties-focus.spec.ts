import { expect, test } from "@playwright/test";
import { openBlankProject, primaryShortcut } from "./helpers";

test("editing properties waits for the lazy inspector to mount", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440x900", "keyboard focus is viewport independent");
  let releaseInspector!: () => void;
  const inspectorReady = new Promise<void>((resolve) => { releaseInspector = resolve; });
  await page.route(/\/assets\/StudioDesignRailSection-[^/]+\.js$/, async (route) => {
    await inspectorReady;
    await route.continue();
  });
  await openBlankProject(page);
  async function command(query: string, name: string) {
    await primaryShortcut(page, "k");
    const dialog = page.getByRole("dialog", { name: "Command palette" });
    await dialog.getByRole("combobox", { name: "Search commands" }).fill(query);
    await expect(dialog.getByRole("option", { name, exact: true })).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("Enter");
    await expect(dialog).toBeHidden();
  }
  await command("insert not", "Insert NOT");
  await command("edit selected properties", "Edit selected properties");
  await expect(page.locator("[data-design-rail-loading]")).toBeVisible();
  // A cold inspector can take more than the former 24-frame retry window.
  await page.evaluate(() => new Promise<void>((resolve) => {
    let frames = 0;
    const next = () => { if (++frames > 30) resolve(); else requestAnimationFrame(next); };
    requestAnimationFrame(next);
  }));
  releaseInspector();
  await expect(page.locator("[data-props-label]")).toBeFocused();
});
