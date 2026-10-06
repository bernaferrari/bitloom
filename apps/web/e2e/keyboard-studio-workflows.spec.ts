import { expect, test, type Page } from "@playwright/test";
import { openBlankProject, primaryShortcut } from "./helpers";

async function runCommand(page: Page, query: string, name: string) {
  await primaryShortcut(page, "k");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  const search = dialog.getByRole("combobox", { name: "Search commands" });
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

async function wireComponents(
  page: Page,
  studio: import("@playwright/test").Locator,
  firstIndex: number,
  secondIndex: number,
  expectedWireCount: number,
) {
  await selectComponents(page, firstIndex, secondIndex);
  await expect(studio).toHaveAttribute("data-selection-count", "2");
  await page.keyboard.press("w");
  await page.keyboard.press("Enter");
  await expect(studio).toHaveAttribute("data-wire-count", String(expectedWireCount));
}

async function observedValue(studio: import("@playwright/test").Locator, typeId: string) {
  const values = JSON.parse((await studio.getAttribute("data-observed-values")) ?? "[]") as {
    typeId: string;
    value: string;
  }[];
  return values.find((entry) => entry.typeId === typeId)?.value;
}

test("builds and runs a student inverter without pointer input", async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "keyboard workflow is viewport independent",
  );
  const { studio } = await openBlankProject(page);

  await runCommand(page, "insert input", "Insert Input");
  await runCommand(page, "insert not", "Insert NOT");
  const revisionBeforeRename = Number(await studio.getAttribute("data-document-revision"));
  await runCommand(page, "edit selected properties", "Edit selected properties");
  const label = page.locator("[data-props-label]");
  await expect(label).toBeFocused();
  await label.fill("Inverter");
  await expect(label).toHaveValue("Inverter");
  await expect(studio).toHaveAttribute("data-document-revision", String(revisionBeforeRename));
  await label.press("Enter");
  await expect
    .poll(async () => Number(await studio.getAttribute("data-document-revision")))
    .toBeGreaterThan(revisionBeforeRename);

  await runCommand(page, "insert output", "Insert Output");
  await expect(studio).toHaveAttribute("data-component-count", "3");

  await wireComponents(page, studio, 0, 1, 1);
  await wireComponents(page, studio, 1, 2, 2);

  await runCommand(page, "run simulation", "Run simulation");
  await expect(studio).toHaveAttribute("data-sim-running", "1");
  await expect.poll(() => observedValue(studio, "C-OUTPUT")).toBe("1");

  await selectComponents(page, 0);
  await runCommand(page, "toggle selected input", "Toggle selected input");
  await expect.poll(() => observedValue(studio, "C-INPUT")).toBe("1");
  await expect.poll(() => observedValue(studio, "C-OUTPUT")).toBe("0");
});

test("creates, enters, and exits a sequential chip without pointer input", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "keyboard workflow is viewport independent",
  );
  const { studio, canvas } = await openBlankProject(page);
  const circuitSwitch = page.locator("[data-circuit-switch]");
  const parentCircuit = await circuitSwitch.inputValue();

  await runCommand(page, "insert input", "Insert Input");
  await runCommand(page, "insert clock", "Insert Clock");
  await runCommand(page, "insert d flip", "Insert D flip-flop");
  await runCommand(page, "insert output", "Insert Output");

  await wireComponents(page, studio, 0, 2, 1);
  await wireComponents(page, studio, 1, 2, 2);
  await wireComponents(page, studio, 2, 3, 3);
  await runCommand(page, "run simulation", "Run simulation");
  await runCommand(page, "step clock edge", "Step clock edge");
  await expect.poll(() => observedValue(studio, "C-OUTPUT")).toBe("0");
  await selectComponents(page, 0);
  await runCommand(page, "toggle selected input", "Toggle selected input");
  await expect.poll(() => observedValue(studio, "C-INPUT")).toBe("1");
  await expect.poll(() => observedValue(studio, "C-OUTPUT")).toBe("0");
  await runCommand(page, "step clock edge", "Step clock edge");
  await expect.poll(() => observedValue(studio, "C-OUTPUT")).toBe("0");
  await runCommand(page, "step clock edge", "Step clock edge");
  await expect.poll(() => observedValue(studio, "C-OUTPUT")).toBe("1");

  await canvas.focus();
  await primaryShortcut(page, "a");
  await expect(studio).toHaveAttribute("data-selection-count", "4");

  await runCommand(page, "make chip", "Make Chip from selection");
  await expect
    .poll(async () => Number(await studio.getAttribute("data-component-count")))
    .toBeLessThan(4);
  await expect(studio).toHaveAttribute("data-selection-count", "1");
  await expect(circuitSwitch.locator("option")).toHaveCount(2);

  await runCommand(page, "enter selected module", "Enter selected module");
  await expect(circuitSwitch).not.toHaveValue(parentCircuit);
  await expect(page.locator("[data-module-breadcrumb]")).toBeVisible();
  await expect(page.locator("canvas.circuit-canvas")).toBeFocused();
  await expect
    .poll(async () => Number(await studio.getAttribute("data-component-count")))
    .toBeGreaterThanOrEqual(3);
  await expect
    .poll(async () => Number(await studio.getAttribute("data-wire-count")))
    .toBeGreaterThanOrEqual(3);
  await expect
    .poll(async () => {
      const values = JSON.parse((await studio.getAttribute("data-observed-values")) ?? "[]") as {
        typeId: string;
      }[];
      return values.map(({ typeId }) => typeId);
    })
    .toEqual(expect.arrayContaining(["C-CLOCK", "C-DFF"]));

  await runCommand(page, "exit parent", "Exit to parent module");
  await expect(circuitSwitch).toHaveValue(parentCircuit);
  await expect(page.locator("[data-module-breadcrumb]")).toHaveCount(0);
  await expect(page.locator("canvas.circuit-canvas")).toBeFocused();
});
