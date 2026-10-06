import { expect, test, type Locator, type Page } from "@playwright/test";
import { captureBrowserErrors, openBlankProject, primaryShortcut } from "./helpers";

async function command(page: Page, name: string) {
  await primaryShortcut(page, "k");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  await dialog.getByRole("combobox", { name: "Search commands" }).fill(name);
  await dialog.getByRole("option", { name, exact: true }).click();
  await expect(dialog).toBeHidden();
}

async function documentState(studio: Locator) {
  return Promise.all(
    ["data-document-revision", "data-undo-depth", "data-component-ids", "data-wire-ids"].map(
      (attribute) => studio.getAttribute(attribute),
    ),
  );
}

async function inspectInterface(page: Page, studio: Locator, chipId: string) {
  const original = await documentState(studio);
  await command(page, "Open object tree");
  const chip = page.locator(`[data-object-component="${chipId}"]`);
  await chip.click();
  await expect(chip).toHaveAttribute("aria-selected", "true");
  await expect(chip.getByRole("gridcell").nth(1)).toHaveText("Module");
  await expect(chip.getByRole("gridcell").nth(2)).toHaveText("2");
  await chip.press("ArrowRight");
  await expect(chip).toHaveAttribute("aria-expanded", "true");
  const input = page.locator(`[data-object-pin="${chipId}.a"]`);
  const output = page.locator(`[data-object-pin="${chipId}.y"]`);
  await expect(input.getByRole("gridcell").nth(0)).toHaveText("A");
  await expect(input.getByRole("gridcell").nth(1)).toHaveText("input");
  await expect(input.locator("[data-logic-value]")).toHaveText("0");
  await expect(output.getByRole("gridcell").nth(0)).toHaveText("Y");
  await expect(output.getByRole("gridcell").nth(1)).toHaveText("output");
  await expect(output.locator("[data-logic-value]")).toHaveText("1");
  await chip.press("ArrowDown");
  await expect(input).toBeFocused();
  await input.press("ArrowDown");
  await expect(output).toBeFocused();
  expect(await documentState(studio)).toEqual(original);
}

test("a circuit sealed as a reusable chip exposes its actual wired interface and measured values after reload", async ({
  page,
}, testInfo) => {
  const noErrors = await captureBrowserErrors(page);
  const { studio, canvas } = await openBlankProject(page, { reducedMotion: true });
  await page.getByRole("button", { name: "Place starter circuit", exact: true }).click();
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await canvas.focus();
  await primaryShortcut(page, "a");
  await expect(studio).toHaveAttribute("data-selection-count", "3");
  await command(page, "Make Chip from selection");
  await expect(page.locator("[data-circuit-switch] option")).toHaveCount(2);
  await expect(studio).toHaveAttribute("data-stamp-mode", "1");
  await page.locator('[data-dock-tool="select"]').click();
  await command(page, "Run simulation");
  const parts = JSON.parse((await studio.getAttribute("data-observed-values"))!) as {
    id: string;
    typeId: string;
  }[];
  const chip = parts.find((part) => part.typeId === "C-SUBCIRCUIT")!;
  expect(chip).toBeDefined();
  await inspectInterface(page, studio, chip.id);
  await page.screenshot({ path: testInfo.outputPath("reusable-chip-logical-interface.png") });

  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(page.locator("[data-circuit-switch] option")).toHaveCount(2);
  await command(page, "Run simulation");
  await inspectInterface(page, studio, chip.id);
  await noErrors();
});
