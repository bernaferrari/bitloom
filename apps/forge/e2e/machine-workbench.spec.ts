import { test, expect, type Page } from "@playwright/test";
import { selectView } from "./editor-controls";

async function openLab(page: Page, example: string) {
  await page.goto("/#/" + example);
  const popup = page.locator("[data-machine-popup] > button").first();
  await expect(page.locator(".editor")).toBeVisible();
  if (page.viewportSize()!.width < 1100) {
    await popup.click();
    await page.locator("[data-compact-explorer] summary").click();
  }
  const lab = page.locator("[data-machine-explorer]:visible");
  await expect(lab).toBeVisible();
  return {
    lab,
    click: (name: string | RegExp) =>
      lab.getByRole("button", { name, exact: typeof name === "string" }).click(),
    outcome: lab.locator("[data-lab-result]"),
  };
}
test("pipeline checks writes, repairs a missed branch and follows a resized sum", async ({
  page,
}) => {
  const { lab, click, outcome } = await openLab(page, "pipeline");
  await expect(outcome).toContainText("RAM[28] ← 36");
  await lab.getByLabel("Numbers to add").selectOption("6");
  await click("7 stages");
  await expect(outcome).toContainText("RAM[20] ← 21");
  await click("Disable branch clearing");
  await expect(outcome).toContainText("should have skipped");
  await click("See the wrong write");
  await click("See the branch");
  await click("Restore branch clearing");
  await expect(outcome).toContainText("All writes match");
  await click("Follow sum to $t3");
  await expect(page.locator("[data-instruction-result]")).toContainText("Value 21");
});
test("dual-core counter can be changed, ordered and raced again", async ({ page }) => {
  const { lab, click, outcome } = await openLab(page, "duo");
  await lab.getByLabel("Core A adds").selectOption("4");
  await lab.getByLabel("Core B adds").selectOption("3");
  await expect(outcome).toContainText("Final value 3 · expected 7");
  await click("Make B wait for A");
  await expect(outcome).toContainText("Final value 7 · expected 7");
  await click(/Core B wrote 7/);
  await expect(page.locator("[data-instruction-result]")).toContainText("Core B → cache B");
  await click("Let both run together");
  await expect(outcome).toContainText("Final value 3 · expected 7");
});
test("GPU repair survives shader changes and a second mask edit", async ({ page }) => {
  const { lab, click, outcome } = await openLab(page, "computer");
  await expect(outcome).toContainText("Pixel (7, 8)");
  await click("Restore pixel");
  await lab.getByLabel("Operand 1").selectOption("x");
  await expect(outcome).toContainText("256 pixels match");
  await click("Hide pixel");
  await expect(outcome).toContainText("1 pixel differs");
  await click("Restore pixel");
  await expect(lab.getByLabel("Operand 1")).toHaveValue("x");
  await click("Follow pixel to display");
  const path = page.locator("[data-instruction-result]");
  if (page.viewportSize()!.width >= 1100) {
    await expect(path).toContainText("Pixel (7, 8) · Colour 3");
    await page.getByRole("button", { name: "Pixel 4, 3", exact: true }).click();
    await expect(path).toContainText("Pixel (4, 3) · Colour 7");
  } else {
    await expect(path).toContainText("Colour 3");
  }
});
for (const [machine, input] of [
  ["pipeline", "memory.Y"],
  ["duo", "ram.DATAA"],
  ["computer", "display.c"],
] as const) {
  test(machine + " wiring can be broken, repaired and undone", async ({ page }) => {
    const { lab, click, outcome } = await openLab(page, machine);
    const initial = (await outcome.textContent())!;
    await click("Edit connections");
    await expect(lab.getByLabel("Receiving input")).toHaveValue(input);
    await click("Disconnect wire");
    await expect(lab.getByLabel("Signal source")).toHaveValue("");
    await expect(page.locator("[data-repair-path]")).toHaveCount(1);
    await expect(outcome).not.toHaveText(initial);
    if (page.viewportSize()!.width >= 1100) {
      await selectView(page, "3D");
      await expect(page.locator(".scene3d [data-repair-path] polyline")).toHaveAttribute(
        "points",
        /\d+,/,
      );
    }
    await click("Restore connection");
    await expect(page.locator("[data-repair-path]")).toHaveCount(0);
    await expect(outcome).toHaveText(initial);
    await click("Undo change");
    await expect(lab.getByLabel("Signal source")).toHaveValue("");
    await click("Restore connection");
    await click(/Done editing/);
    await expect(outcome).toHaveText(initial);
  });
}
test("phone can fix a missing pixel without opening code", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { click, outcome } = await openLab(page, "computer");
  await click("Restore pixel");
  await expect(outcome).toContainText("256 pixels match");
});
test("GPU traces the selected row through RAM and the shared clock network", async ({ page }) => {
  const { click } = await openLab(page, "computer");
  await click("Follow row 8 to RAM");
  const path = page.locator("[data-instruction-result]");
  await expect(path).toContainText("RAM word 8");
  await expect(page.locator("[data-transfer-values]")).toContainText("Data 16642");
  if (page.viewportSize()!.width >= 1100) {
    await page.getByRole("button", { name: "Pixel 4, 3", exact: true }).click();
    await expect(path).toContainText("RAM word 3");
  }
  await click("Trace both clocks");
  await expect(path).toContainText("GPU clock");
  await expect(page.locator("[data-transfer]")).toHaveCount(5);
});

test("GPU cables expand independently and stay open when changing views", async ({ page }) => {
  const { click, outcome } = await openLab(page, "computer");
  const canvas = page.locator(".canvas-wrap:visible");
  const video = canvas.getByRole("button", { name: "Expand Video · 5 wires" });
  if (page.viewportSize()!.width < 1100) {
    await page
      .locator("[data-machine-popup]")
      .getByRole("button", { name: "Close", exact: true })
      .click();
  }
  await expect(video).toBeVisible();
  await expect(canvas.locator("[data-cable]")).toHaveCount(4);
  await video.click();
  await expect(canvas.getByRole("button", { name: "Bundle Video · 5 wires" })).toBeVisible();
  await expect(canvas.locator('[data-cable][aria-expanded="false"]')).toHaveCount(3);
  await expect(canvas.locator("[data-board-signals]")).toContainText("RGB");
  if (page.viewportSize()!.width < 1100) return;
  await selectView(page, "3D");
  const scene = page.locator(".scene3d:visible");
  await scene.getByRole("button", { name: "Bundle Video · 5 wires" }).click();
  await expect(scene.locator('[data-cable][aria-expanded="false"]')).toHaveCount(4);
  await click("Show all wires");
  await expect(scene.locator("[data-cable]")).toHaveCount(0);
  await click("Bundle wires");
  await expect(scene.locator("[data-cable]")).toHaveCount(4);
  await expect(outcome).toContainText("Pixel (7, 8)");
  await selectView(page, "Schematic");
  await click("Edit connections");
  await expect(canvas.locator("[data-cable]")).toHaveCount(0);
  await click("Disconnect wire");
  await click(/Done editing/);
  await expect(canvas.locator("[data-cable]")).toHaveCount(3);
  await expect(video).toHaveCount(0);
});

test("clock links expose their measured levels from either view", async ({ page }) => {
  test.skip(page.viewportSize()!.width < 1100, "docked controls");
  await openLab(page, "computer");
  const expectTrace = async () => {
    const readout = page.locator("[data-clock-levels]:visible");
    await expect(readout.getByRole("img")).toHaveCount(2);
    await expect(readout.locator("b")).toHaveText(["Low", "High"]);
    await page.getByRole("button", { name: "Back to overview", exact: true }).first().click();
  };
  await expect(page.locator("[data-clock-link]:visible")).toHaveCount(2);
  await page.locator('[data-clock-link="CPU clock"]:visible').click();
  await expectTrace();
  await selectView(page, "3D");
  await page.locator('.scene3d [data-clock-link="GPU clock"]').click();
  await expectTrace();
});
