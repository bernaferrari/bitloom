import { expect, test, type Page } from "@playwright/test";
import { captureBrowserErrors, openBlankProject } from "./helpers";

async function openParts(page: Page) {
  const palette = page.locator("[data-asset-palette]");
  if (!(await palette.isVisible())) {
    const inspector = page.locator("[data-studio-right-panel]");
    if (await inspector.isVisible()) {
      await inspector.getByRole("button", { name: /Collapse|Recolher/i }).click();
    }
    await page.locator("[data-dock-open-parts]").click();
  }
  await expect(palette).toBeVisible();
  return palette;
}

async function chooseLanguage(page: Page, locale: "en" | "pt-BR") {
  await page.locator("[data-more-menu]").click();
  await page.locator("[data-menu-settings]").click();
  const settings = page.locator("[data-settings-panel]");
  await expect(settings).toBeVisible();
  await settings
    .locator("summary")
    .filter({ hasText: /Language and display|Idioma e visualização/ })
    .click();
  await settings.locator("[data-locale-select]").selectOption(locale);
  await settings.locator("[data-settings-close]").click();
  await expect(settings).toBeHidden();
}

test("palette keyboard browsing, port context, and empty-search recovery stay in the palette", async ({
  page,
}) => {
  const assertNoBrowserErrors = await captureBrowserErrors(page);
  const { studio } = await openBlankProject(page);
  await chooseLanguage(page, "en");
  const palette = await openParts(page);
  const search = palette.locator("[data-palette-search]");
  const input = palette.locator('[data-place-id="C-INPUT"]');
  const output = palette.locator('[data-place-id="C-OUTPUT"]');

  await expect(search).toHaveValue("");
  await expect(palette.locator('[data-focused="true"]')).toHaveCount(0);
  await search.click();
  await search.press("ArrowDown");
  await expect(input).toHaveAttribute("data-focused", "true");
  await expect(search).toBeFocused();
  await expect(palette.locator("[data-palette-port-summary]")).toHaveText("1 output · 1-bit");

  // Reach the first tile through the native tab order, including browse/category controls.
  for (let step = 0; step < 12; step++) {
    if (await input.evaluate((element) => document.activeElement === element)) break;
    await page.keyboard.press("Tab");
  }
  await expect(input).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(output).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(input).toBeFocused();

  await page.keyboard.press("End");
  const lastGroup = palette.locator("[data-palette-group]").last();
  await expect(lastGroup).toHaveAttribute("data-palette-group-open", "true");
  await expect(lastGroup.locator("[data-place-id]").last()).toBeFocused();
  await page.keyboard.press("Home");
  await expect(input).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(output).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(input).toBeFocused();
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await expect(studio).toHaveAttribute("data-tool", "select");

  await search.fill("C-BUS8-EQ");
  const results = palette.locator('[data-palette-group="search"]');
  await expect(results.getByRole("heading", { name: "Search results", exact: true })).toBeVisible();
  await expect(results.locator("button.cs-lib-head")).toHaveCount(0);
  await expect(palette.locator("[data-palette-port-summary]")).toHaveText(
    "2 8-bit inputs · 1 1-bit output",
  );
  await expect(results.locator('[data-place-id="C-BUS8-EQ"]')).toHaveAttribute(
    "title",
    /2 8-bit inputs · 1 1-bit output/,
  );

  await chooseLanguage(page, "pt-BR");
  await openParts(page);
  await expect(search).toHaveAccessibleName("Buscar uma peça");
  await expect(palette.locator("[data-palette-port-summary]")).toHaveText(
    "2 entradas de 8 bits · 1 saída de 1 bit",
  );
  await expect(results.locator('[data-place-id="C-BUS8-EQ"]')).toHaveAttribute(
    "title",
    /2 entradas de 8 bits · 1 saída de 1 bit/,
  );

  await search.fill("no-such-part-987654");
  await expect(palette.locator("[data-place-id]")).toHaveCount(0);
  const emptyState = palette.locator(".cs-insp-empty");
  await expect(emptyState).toBeVisible();
  await emptyState.getByRole("button", { name: "Limpar busca", exact: true }).click();
  await expect(search).toHaveValue("");
  await expect(search).toBeFocused();
  await expect(input).toBeVisible();
  await expect(palette.locator('[data-focused="true"]')).toHaveCount(0);
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await assertNoBrowserErrors();
});
