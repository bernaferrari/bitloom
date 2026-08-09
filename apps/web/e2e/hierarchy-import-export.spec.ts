import { expect, test } from "@playwright/test";
import { openBlankProject, placePart } from "./helpers";

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-1440x900", "workflow is covered at the desktop canvas size");
});

test("enters and exits a referenced child circuit", async ({ page }) => {
  const { studio, canvas } = await openBlankProject(page);
  const circuitSwitch = page.locator("[data-circuit-switch]");
  const rootId = await circuitSwitch.inputValue();
  await placePart(page, canvas, "C-NOT", 420, 300);
  await page.locator('[data-dock-tool="select"]').click();
  await canvas.click({ position: { x: 447, y: 313 } });
  await expect(studio).toHaveAttribute("data-selection-count", "1");
  await page.locator("[data-more-menu]").click();
  await page.locator("[data-make-chip]").click();
  await expect(circuitSwitch.locator("option")).toHaveCount(2);
  const childId = await circuitSwitch.locator("option").nth(1).getAttribute("value");
  expect(childId).toBeTruthy();

  await page.locator('[data-dock-tool="select"]').click();
  await canvas.dblclick({ position: { x: 447, y: 313 } });
  await expect(circuitSwitch).toHaveValue(childId!);
  await expect(page.locator("[data-module-breadcrumb]")).toBeVisible();

  await page.locator("[data-module-up]").click();
  await expect(circuitSwitch).toHaveValue(rootId);
  await expect(page.locator("[data-module-breadcrumb]")).toHaveCount(0);
});

test("imports a Logisim circuit with a visible report and exports structural VHDL", async ({ page }) => {
  const { studio } = await openBlankProject(page);
  await page.locator("[data-open-share]").click();
  await expect(page.locator("[data-share-card]")).toBeVisible();

  await page.locator("[data-logisim-import-input]").setInputFiles({
    name: "gates.circ",
    mimeType: "application/xml",
    buffer: Buffer.from(`<?xml version="1.0"?>
      <project source="2.7.1" version="1.0">
        <circuit name="main">
          <wire from="(10,10)" to="(80,10)"/>
          <comp lib="0" loc="(10,10)" name="Pin"/>
          <comp lib="0" loc="(80,10)" name="NOT Gate"/>
          <comp lib="0" loc="(40,40)" name="AND Gate"/>
          <custom-foo bar="1"/>
        </circuit>
      </project>`),
  });

  const report = page.locator("[data-logisim-report]");
  await expect(report).toHaveAttribute("data-logisim-ok", "1");
  await expect(report).toHaveAttribute("data-logisim-profile", "classic");
  expect(await report.locator("[data-logisim-item]").count()).toBeGreaterThanOrEqual(4);
  await expect(report.locator('[data-logisim-item][data-logisim-class="equivalent"]')).toHaveCount(3);
  await expect(report.locator('[data-logisim-item][data-logisim-class="opaque_preserved"]')).not.toHaveCount(0);
  await expect(studio).toHaveAttribute("data-component-count", "3");

  await page.locator("[data-share-export-vhdl]").click();
  await expect(page.locator("[data-vhdl-dialog]")).toBeVisible();
  await expect(page.locator("[data-vhdl-output]")).toContainText(/entity\s+Main/i);
});

test("supports selection, tools, and simulation from the keyboard", async ({ page }) => {
  const { studio, canvas } = await openBlankProject(page);
  await placePart(page, canvas, "C-INPUT", 260, 300);
  await placePart(page, canvas, "C-NOT", 460, 300);
  await placePart(page, canvas, "C-OUTPUT", 660, 300);
  await page.locator('[data-dock-tool="wire"]').click();
  await canvas.click({ position: { x: 287, y: 313 } });
  await canvas.click({ position: { x: 460, y: 313 } });
  await canvas.click({ position: { x: 498, y: 313 } });
  await canvas.click({ position: { x: 660, y: 313 } });
  await expect(studio).toHaveAttribute("data-wire-count", "2");
  await studio.focus();

  await page.keyboard.press("Escape");
  await expect(studio).toHaveAttribute("data-tool", "select");
  await page.keyboard.press("Tab");
  await expect(studio).toHaveAttribute("data-selection-count", "1");
  await page.keyboard.press("w");
  await expect(studio).toHaveAttribute("data-tool", "wire");
  await page.keyboard.press("Escape");
  await expect(studio).toHaveAttribute("data-tool", "select");
  await page.keyboard.press("r");
  await expect(studio).toHaveAttribute("data-sim-running", "1");
});
