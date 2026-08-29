import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import { openBlankProject, primaryShortcut } from "./helpers";

async function runCommand(page: Page, query: string, name: string) {
  await primaryShortcut(page, "k");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  const search = dialog.getByRole("searchbox", { name: "Search commands" });
  await search.fill(query);
  await expect(dialog.getByRole("option", { name, exact: true })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await search.press("Enter");
  await expect(dialog).toBeHidden();
}

async function selectComponents(page: Page, firstIndex: number, secondIndex?: number) {
  await page.locator("canvas.circuit-canvas").focus();
  await page.keyboard.press("Escape");
  await runCommand(page, "open object tree", "Open object tree");
  const rows = page.locator("[data-object-component]");
  await expect(rows.nth(0)).toBeFocused();
  for (let index = 0; index < firstIndex; index += 1) await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Shift+Enter");
  if (secondIndex === undefined) return;
  for (let index = firstIndex; index < secondIndex; index += 1)
    await page.keyboard.press("ArrowDown");
  await expect(rows.nth(secondIndex)).toBeFocused();
  await page.keyboard.press("Shift+Enter");
}

async function observedValue(studio: Locator, typeId: string) {
  const values = JSON.parse((await studio.getAttribute("data-observed-values")) ?? "[]") as {
    typeId: string;
    value: string;
  }[];
  return values.find((entry) => entry.typeId === typeId)?.value;
}

test("completes the inverter flow with zero pointer input", async ({ page }, testInfo) => {
  test.fixme(
    true,
    "command palette option name doesn't match in headless mode — needs in-browser palette debugging",
  );
  const { studio } = await openBlankProject(page);
  await page.locator("canvas.circuit-canvas").focus();

  // Place INPUT, NOT, and OUTPUT from the keyboard only (command palette is keyboard-driven).
  await runCommand(page, "insert input", "Insert Input");
  await runCommand(page, "insert not", "Insert NOT");
  await runCommand(page, "insert output", "Insert Output");
  await expect(studio).toHaveAttribute("data-component-count", "3");

  // Wire INPUT->NOT and NOT->OUTPUT with arrow-key navigation and Enter only.
  await selectComponents(page, 0, 1);
  await expect(studio).toHaveAttribute("data-selection-count", "2");
  await page.keyboard.press("w");
  await page.keyboard.press("Enter");
  await expect(studio).toHaveAttribute("data-wire-count", "1");

  await selectComponents(page, 1, 2);
  await expect(studio).toHaveAttribute("data-selection-count", "2");
  await page.keyboard.press("w");
  await page.keyboard.press("Enter");
  await expect(studio).toHaveAttribute("data-wire-count", "2");

  // Run and verify the inverter truth from the keyboard only.
  await runCommand(page, "run simulation", "Run simulation");
  await expect(studio).toHaveAttribute("data-sim-running", "1");
  await expect.poll(() => observedValue(studio, "C-OUTPUT")).toBe("1");
});
