import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { openBlankProject, placePartAtWorld, primaryShortcut } from "./helpers";

async function selectFirstPart(page: Page) {
  await page.evaluate(() => window.dispatchEvent(new CustomEvent("cs:open-parts")));
  await page.locator('[data-left-panel="layers"]').click();
  await page.locator("[data-object-component]").first().click();
  await expect(page.locator("[data-component-count]")).toHaveAttribute("data-selection-count", "1");
}

async function closeToolPanels(page: Page) {
  const left = page.locator("[data-studio-left-panel]");
  await left.waitFor({ state: "visible", timeout: 500 }).catch(() => undefined);
  if (await left.isVisible()) await page.locator("[data-close-parts-library]").click();
  const right = page.locator("[data-studio-right-panel]");
  await right.waitFor({ state: "visible", timeout: 500 }).catch(() => undefined);
  if (await right.isVisible()) {
    await right.getByRole("button", { name: /Collapse inspector/i }).click();
  }
}

test("keeps contextual selection actions direct, reversible, and reachable", async ({
  page,
}, testInfo) => {
  const { studio, canvas } = await openBlankProject(page, { reducedMotion: true });
  await placePartAtWorld(page, "C-NOT", 420, 300);
  await selectFirstPart(page);
  await closeToolPanels(page);

  const toolbar = page.getByRole("toolbar", { name: /Selection actions/i });
  await expect(toolbar).toBeVisible();
  await expect(toolbar).toHaveAttribute("data-placement", /above|below/);
  await expect(toolbar.locator('[data-selection-action="edit"]')).toBeVisible();
  await expect(toolbar.locator('[data-selection-action="duplicate"]')).toBeVisible();
  await expect(toolbar.locator('[data-selection-action="rotate"]')).toBeVisible();
  await expect(toolbar.locator('[data-selection-action="make-chip"]')).toBeVisible();
  await expect(toolbar.locator('[data-selection-action="delete"]')).toBeVisible();

  const board = await page.locator("[data-board-surface]").boundingBox();
  const toolbarBox = await toolbar.boundingBox();
  if (!board || !toolbarBox) throw new Error("Selection toolbar or board has no layout bounds");
  expect(toolbarBox.x).toBeGreaterThanOrEqual(board.x);
  expect(toolbarBox.x + toolbarBox.width).toBeLessThanOrEqual(board.x + board.width);
  const minimumTarget = testInfo.project.name.includes("800x1280") ? 44 : 40;
  for (const box of await toolbar.locator("button").evaluateAll((buttons) =>
    buttons.map((button) => {
      const rect = button.getBoundingClientRect();
      return { width: rect.width, height: rect.height };
    }),
  )) {
    expect(box.width).toBeGreaterThanOrEqual(minimumTarget);
    expect(box.height).toBeGreaterThanOrEqual(minimumTarget);
  }
  const accessibility = await new AxeBuilder({ page }).include(".cs-sel-toolbar").analyze();
  expect(
    accessibility.violations.filter(({ impact }) => impact === "serious" || impact === "critical"),
  ).toEqual([]);
  await expect(page).toHaveScreenshot("selection-contextual-actions.png", {
    animations: "disabled",
    caret: "hide",
    maxDiffPixelRatio: 0.01,
  });

  await toolbar.locator('[data-selection-action="edit"]').click();
  const properties = page.locator("[data-properties-panel]");
  await expect(properties).toBeVisible();
  await expect
    .poll(() => properties.evaluate((panel) => panel.contains(document.activeElement)))
    .toBe(true);
  await closeToolPanels(page);

  await toolbar.locator('[data-selection-action="duplicate"]').click();
  await expect(studio).toHaveAttribute("data-component-count", "2");
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-component-count", "1");
  await selectFirstPart(page);
  await closeToolPanels(page);
  await studio.focus();
  await primaryShortcut(page, "d");
  await expect(studio).toHaveAttribute("data-component-count", "2");
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-component-count", "1");

  await selectFirstPart(page);
  await closeToolPanels(page);
  const revision = await studio.getAttribute("data-document-revision");
  await toolbar.locator('[data-selection-action="rotate"]').click();
  await expect(studio).not.toHaveAttribute("data-document-revision", revision!);
  await primaryShortcut(page, "z");

  await selectFirstPart(page);
  await closeToolPanels(page);
  await toolbar.locator('[data-selection-action="delete"]').click();
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await expect(canvas).toBeFocused();
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-component-count", "1");

  await selectFirstPart(page);
  await closeToolPanels(page);
  await studio.focus();
  await page.keyboard.press("Enter");
  await expect(properties).toBeVisible();
  await expect
    .poll(() => properties.evaluate((panel) => panel.contains(document.activeElement)))
    .toBe(true);
  await closeToolPanels(page);

  await studio.focus();
  await primaryShortcut(page, "d");
  await primaryShortcut(page, "a");
  await expect(studio).toHaveAttribute("data-selection-count", "2");
  await expect(toolbar).toHaveAttribute("data-selection-count", "2");
  await page.keyboard.press("Escape");
  await expect(studio).toHaveAttribute("data-selection-count", "0");
  await expect(toolbar).toBeHidden();
  await expect(canvas).toBeFocused();
});
