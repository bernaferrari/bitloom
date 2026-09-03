import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { dismissWelcome, openBlankProject, primaryShortcut } from "./helpers";

async function expectSelectionChromeInsideBoard(page: import("@playwright/test").Page) {
  const board = await page.locator("[data-board-surface]").boundingBox();
  const toolbar = await page.locator(".cs-sel-toolbar").boundingBox();
  if (!board || !toolbar) throw new Error("Selection toolbar or board has no layout bounds");
  expect(toolbar.x).toBeGreaterThanOrEqual(board.x);
  expect(toolbar.y).toBeGreaterThanOrEqual(board.y);
  expect(toolbar.x + toolbar.width).toBeLessThanOrEqual(board.x + board.width);
  expect(toolbar.y + toolbar.height).toBeLessThanOrEqual(board.y + board.height);
}

test("fuzzy-runs categorized commands, inserts components, and restores board focus", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "command interaction is covered once; viewport layout has its own matrix",
  );
  const { studio, canvas } = await openBlankProject(page);
  await studio.focus();
  await primaryShortcut(page, "k");

  const dialog = page.getByRole("dialog", { name: "Command palette" });
  const search = dialog.getByRole("searchbox", { name: "Search commands" });
  await expect(dialog).toBeVisible();
  await expect(search).toBeFocused();
  await expect(dialog.getByRole("group", { name: "Tools" })).toBeVisible();
  await expect(dialog.getByRole("group", { name: "Components" })).toBeVisible();
  await expect(dialog.getByRole("group", { name: "View" })).toBeVisible();
  await expect(dialog.getByRole("group", { name: "Export" })).toBeVisible();
  const commandIds = await dialog
    .getByRole("option")
    .evaluateAll((options) => options.map((option) => option.getAttribute("data-command-id")));
  expect(new Set(commandIds).size).toBe(commandIds.length);

  const accessibility = await new AxeBuilder({ page }).include(".cs-command-palette").analyze();
  expect(accessibility.violations.map(({ id }) => id)).toEqual([]);
  await expect(dialog).toHaveScreenshot("command-palette.png", {
    animations: "disabled",
    caret: "hide",
    maxDiffPixelRatio: 0.01,
  });

  await search.fill("frsel");
  await expect(dialog.getByRole("option", { name: /Frame selection/ })).toHaveAttribute(
    "aria-selected",
    "true",
  );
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

  await primaryShortcut(page, "k");
  await search.fill("insert not");
  await expect(dialog.getByRole("option", { name: "Insert NOT", exact: true })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  const revisionBeforeInsert = Number(await studio.getAttribute("data-document-revision"));
  await search.press("Enter");
  await expect(studio).toHaveAttribute("data-component-count", "1");
  await expect(studio).toHaveAttribute("data-document-revision", String(revisionBeforeInsert + 1));
  await expect(studio).toHaveAttribute("data-selection-count", "1");
  await expect(canvas).toBeFocused();
  await expectSelectionChromeInsideBoard(page);

  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await primaryShortcut(page, "Shift+z");
  await expect(studio).toHaveAttribute("data-component-count", "1");

  await page.locator("[data-zoom-in]").click();
  await page.locator("[data-zoom-in]").click();
  await primaryShortcut(page, "k");
  await search.fill("insert output");
  await expect(dialog.getByRole("option", { name: "Insert Output", exact: true })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await search.press("Enter");
  await expect(studio).toHaveAttribute("data-component-count", "2");
  await expectSelectionChromeInsideBoard(page);
});

test("viewer mode rejects keyboard insertion without mutating the document", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "read-only behavior is viewport independent",
  );
  const { studio } = await openBlankProject(page);
  await page.evaluate(() => {
    localStorage.setItem("cs.role", "viewer");
    window.dispatchEvent(new CustomEvent("cs:settings-changed"));
  });
  await expect(page.locator("[data-viewer-banner]")).toBeVisible();
  await primaryShortcut(page, "k");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  const search = dialog.getByRole("searchbox", { name: "Search commands" });
  await search.fill("insert input");
  await search.press("Enter");
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await expect(page.locator("[data-viewer-banner]")).toContainText(/read.?only|view only/i);
});

test("component commands are scoped out of non-studio routes", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440x900", "route scoping is viewport independent");
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
  await dismissWelcome(page);
  await primaryShortcut(page, "k");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  const search = dialog.getByRole("searchbox", { name: "Search commands" });
  await search.fill("insert not");
  await expect(dialog.getByText("No commands found")).toBeVisible();
});
