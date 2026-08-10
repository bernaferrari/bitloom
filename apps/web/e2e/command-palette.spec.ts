import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openBlankProject, primaryShortcut } from "./helpers";

test("fuzzy-runs categorized commands and restores studio focus", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440x900", "command interaction is covered once; viewport layout has its own matrix");
  const { studio } = await openBlankProject(page);
  await studio.focus();
  await primaryShortcut(page, "k");

  const dialog = page.getByRole("dialog", { name: "Command palette" });
  const search = dialog.getByRole("searchbox", { name: "Search commands" });
  await expect(dialog).toBeVisible();
  await expect(search).toBeFocused();
  await expect(dialog.getByRole("group", { name: "Tools" })).toBeVisible();
  await expect(dialog.getByRole("group", { name: "View" })).toBeVisible();
  await expect(dialog.getByRole("group", { name: "Export" })).toBeVisible();

  const accessibility = await new AxeBuilder({ page }).include(".cs-command-palette").analyze();
  expect(accessibility.violations.map(({ id }) => id)).toEqual([]);
  await expect(dialog).toHaveScreenshot("command-palette.png", { animations: "disabled", caret: "hide", maxDiffPixelRatio: 0.01 });

  await search.fill("frsel");
  await expect(dialog.getByRole("option")).toHaveCount(1);
  await expect(dialog.getByRole("option", { name: /Frame selection/ })).toHaveAttribute("aria-selected", "true");
  await search.press("Enter");
  await expect(dialog).toBeHidden();
  await expect(studio).toBeFocused();

  await primaryShortcut(page, "k");
  await search.fill("connect");
  await search.press("Enter");
  await expect(studio).toHaveAttribute("data-tool", "wire");
  await expect(studio).toBeFocused();

  await primaryShortcut(page, "k");
  await search.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(studio).toBeFocused();
});
