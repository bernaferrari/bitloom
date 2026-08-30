import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { captureBrowserErrors, dismissWelcome } from "./helpers";

async function openPaletteEditor(page: Page, locale: "en" | "pt-BR") {
  await page.goto("/");
  await page.evaluate((nextLocale) => {
    localStorage.clear();
    sessionStorage.clear();
    localStorage.setItem("circuit-studio.locale", nextLocale);
  }, locale);
  await page.reload();
  await dismissWelcome(page);
  await page.locator("[data-home-blank], [data-home-new-project]").first().click();

  const studio = page.locator("[data-component-count]");
  const canvas = page.locator("canvas.circuit-canvas");
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await expect(canvas).toBeVisible();
  const keyboardTipDismiss = page.locator("[data-keyboard-tip-dismiss]");
  if (await keyboardTipDismiss.isVisible()) await keyboardTipDismiss.click();
  const palette = page.locator("[data-asset-palette]");
  if (!(await palette.isVisible())) {
    const openParts = page.locator("[data-dock-open-parts]");
    if (await openParts.isVisible()) {
      await openParts.click();
    } else {
      await page.locator("[data-dock-more]").click();
      await page.getByRole("menuitem", { name: /Parts|Peças|Componentes/i }).click();
    }
  }
  await expect(palette).toBeVisible();
  return { studio, canvas };
}

async function attachPaletteScreenshot(page: Page, testInfo: TestInfo, name: string) {
  const path = testInfo.outputPath(`${name}-${testInfo.project.name}.png`);
  await page.screenshot({ path, fullPage: true, animations: "disabled" });
  await testInfo.attach(`${name}-${testInfo.project.name}`, { path, contentType: "image/png" });
}

test("palette search, single placement, explicit repeat, and tool return form one workflow", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === "chromium-1280x800", "Three product target viewports");
  const assertNoBrowserErrors = await captureBrowserErrors(page);
  const { studio, canvas } = await openPaletteEditor(page, "en");

  const browseGroups = page.locator("[data-palette-group]");
  await expect(browseGroups.first()).toHaveAttribute("data-palette-group", "io");
  expect(
    await browseGroups.evaluateAll(
      (groups) =>
        groups.filter((group) => group.getAttribute("data-palette-group-open") === "true").length,
    ),
  ).toBe(1);

  await studio.focus();
  await page.keyboard.press("/");
  const search = page.locator("[data-palette-search]");
  await expect(search).toBeFocused();
  await search.fill("C-NOT");
  await search.press("Enter");
  await expect(studio).toHaveAttribute("data-tool", "place");
  await expect(page.locator("[data-palette-action]")).toContainText(
    "Click the board to place NOT once. Shift-click to keep placing.",
  );

  await search.press("Escape");
  const notTiles = page.getByRole("button", { name: "NOT", exact: true });
  await expect(notTiles).toHaveCount(1);
  await expect(notTiles).toHaveAttribute("aria-pressed", "true");
  const openAfterRecent = await page
    .locator('[data-palette-group-open="true"]')
    .evaluateAll((groups) => groups.map((group) => group.getAttribute("data-palette-group")));
  expect(openAfterRecent).toEqual(["recents"]);

  const canvasBox = await canvas.boundingBox();
  expect(canvasBox).not.toBeNull();
  await page.mouse.move(canvasBox!.x + canvasBox!.width * 0.56, canvasBox!.y + 260);
  await attachPaletteScreenshot(page, testInfo, "palette-place-ghost-en");

  await canvas.click({ position: { x: canvasBox!.width * 0.56, y: 260 } });
  await expect(studio).toHaveAttribute("data-component-count", "1");
  await expect(studio).toHaveAttribute("data-tool", "select");
  await expect(page.locator('[data-dock-tool="select"]')).toHaveAttribute("data-active", "true");

  await studio.focus();
  await page.keyboard.press("q");
  await expect(studio).toHaveAttribute("data-tool", "place");
  await expect(studio).toHaveAttribute("data-place-ready", "true");
  await canvas.click({ position: { x: canvasBox!.width * 0.66, y: 340 }, modifiers: ["Shift"] });
  await expect(studio).toHaveAttribute("data-component-count", "2");
  await expect(studio).toHaveAttribute("data-tool", "place");

  await expect(studio).toHaveAttribute("data-place-ready", "true");
  await canvas.click({ position: { x: canvasBox!.width * 0.76, y: 420 } });
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-tool", "select");

  const wire = page.locator('[data-dock-tool="wire"]');
  await studio.focus();
  await page.keyboard.press("w");
  await expect(studio).toHaveAttribute("data-tool", "wire");
  await expect(wire).toHaveAttribute("data-active", "true");
  await expect(wire).toHaveAttribute("aria-keyshortcuts", "W");
  await expect(wire).toHaveAttribute("title", "Wire (W)");

  const accessibility = await new AxeBuilder({ page })
    .include("[data-asset-palette]")
    .include("[data-canvas-tool-dock]")
    .analyze();
  expect(
    accessibility.violations
      .filter(({ impact }) => impact === "critical" || impact === "serious")
      .map(({ id }) => id),
  ).toEqual([]);
  await assertNoBrowserErrors();
});

test("Portuguese palette keeps the same compact learnable hierarchy", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === "chromium-1280x800", "Three product target viewports");
  const assertNoBrowserErrors = await captureBrowserErrors(page);
  const { studio } = await openPaletteEditor(page, "pt-BR");

  await expect(page.getByLabel("Buscar uma peça")).toBeVisible();
  await expect(page.locator("[data-palette-action]")).toContainText(
    "Escolha uma peça ou arraste-a direto para a placa.",
  );
  await expect(page.locator('[data-palette-group-open="true"]')).toHaveCount(1);
  await expect(page.locator('[data-dock-tool="select"]')).toHaveAttribute("data-active", "true");
  await attachPaletteScreenshot(page, testInfo, "palette-instruments-pt");
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await assertNoBrowserErrors();
});
