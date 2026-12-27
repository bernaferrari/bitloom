import { selectView } from "./editor-controls";
import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

test("the Library leads into the editable round-robin arbiter", async ({ page }) => {
  await page.goto("/#/library");
  await expect(page.locator("[data-lab]")).toHaveCount(13);
  const scan = await new AxeBuilder({ page }).withRules(["color-contrast"]).analyze();
  expect(scan.violations).toEqual([]);
  await page.locator('[data-lab="duo"]').click();
  const compact = page.viewportSize()!.width < 1100;
  if (compact) await page.locator('[data-machine-popup="duo"] > button').click();
  const lab = page.locator("[data-machine-lab]");
  await lab.getByRole("button", { name: "Hardware", exact: true }).click();
  await lab.getByRole("button", { name: "Bus arbiter", exact: true }).click();
  if (compact) await page.locator('[data-machine-popup="inside"] > button').click();
  const parts = page.locator("[data-inside-chips]");
  await expect(parts.getByText("Choose core")).toBeVisible();
  await parts.getByText("Hold grant").click();
  if (compact && !(await page.locator("[data-chip-ports]").isVisible()))
    await page.locator('[data-machine-popup="inside"] > button').click();
  await expect(page.locator("[data-chip-ports]")).toContainText("While RAM is busy");
  await expect(page.locator("svg.canvas .kind-reg")).toHaveCount(2);
});

test("phone can explore the two cores and return to the same cycle", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/starter");
  const menu = page.locator("[data-processor-menu]");
  await menu.locator("summary").click();
  await menu.getByRole("button").first().press("Escape");
  await expect(menu.getByRole("button").first()).toBeHidden();
  await menu.locator("summary").click();
  await menu.getByRole("button", { name: /RV32I/ }).click();
  const nav = page.getByRole("navigation", { name: "Focus hardware" });
  const ram = page.locator('[data-duo-face="ram"]');
  await expect(page.locator("[data-duo-face][data-overview]")).toHaveCount(5);
  const bar = await nav.boundingBox();
  await expect.poll(async () => (await ram.boundingBox())!.y).toBeGreaterThan(bar!.y + bar!.height);
  const scope = page.locator("[data-duo-scope]");
  await expect(scope).toContainText("Cycle 30");
  for (const name of ["Core A", "L1 A", "Core B", "L1 B", "RAM"]) {
    const target = nav.getByRole("button", { name: "Focus " + name });
    await target.click();
    await expect(target).toHaveAttribute("aria-pressed", "true");
    if (name === "Core B") await expect(page.locator('[data-duo-face="B"]')).toContainText("sw x5");
  }
  await nav.getByText("Fit all").click();
  await expect(page.locator('[data-duo-face="B"]')).toBeInViewport({ ratio: 0.99 });
  await expect(scope).toContainText("Cycle 30");
});

test("trace a live MIPS return path across views without moving the debugger", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#/library");
  await page.locator('[data-lab="datapath"]').click();
  await expect(page).toHaveURL(/#\/datapath$/);
  const lab = page.locator('[data-machine-lab="mips"]');
  const picker = page.getByRole("group", { name: "Follow a signal" });
  const result = page.locator("[data-instruction-result]");
  await expect(result).toContainText("Set $t0 to 5");
  await expect(page.locator('svg [data-part="ram"]')).toHaveCount(0);
  await expect(page.locator('svg [data-part="bank"]')).toHaveCount(1);
  await lab.getByRole("button", { name: "Show assembly" }).click();
  await expect(lab.locator('[aria-current="step"]')).toContainText("addiu");
  await lab.getByRole("button", { name: "Show meaning" }).click();
  const trace = picker.getByRole("combobox", { name: "Trace a signal" });
  await trace.selectOption("write");
  await expect(page.locator("[data-path-caption]")).toContainText("ALU → $t0 · 5");
  await lab.getByRole("button", { name: "Step", exact: true }).click();
  const step = lab.locator('[aria-current="step"]');
  await expect(step).toContainText("$t1");
  await lab.getByRole("button", { name: "Check program" }).click();
  await expect(lab.getByRole("status")).toContainText("Matches Mini MIPS through cycle 19");
  await expect(step).toContainText("$t1");
  await selectView(page, "3D");
  await expect(page.locator(".scene3d canvas").first()).toBeVisible();
  await expect(trace).toHaveValue("write");
  await trace.selectOption("branch");
  await expect(page.locator("[data-path-caption]")).toContainText("PC 8");
  await picker.getByRole("button", { name: "All wires" }).click();
  await expect(page.locator("[data-path-caption]")).toHaveCount(0);
  const wireCount = () =>
    page.evaluate(
      () => (window as unknown as { __forge3d: { wires(): unknown[] } }).__forge3d.wires().length,
    );
  await expect.poll(wireCount).toBe(33);
  await picker.getByRole("button", { name: "This instruction" }).click();
  await expect.poll(wireCount).toBe(5);
  await expect(page.locator('[data-transfer-part="writeback"]')).toBeVisible();
  await lab.locator('[title="Replay from reset to PC 8"]').click();
  await expect(result).toContainText("0 + 5 = 5");
  const readings = page.locator("[data-transfer] b");
  await expect(readings.filter({ hasText: /^0$/ })).toBeVisible();
  await expect(readings.filter({ hasText: /^5$/ })).toHaveCount(2);
  await expect(readings.filter({ hasText: /^5$/ }).first()).toBeVisible();
  await lab.locator('[title="Replay from reset to PC 16"]').click();
  await expect(result).toContainText("Jump to address 8");
  await lab.locator('[title="Replay from reset to PC 24"]').click();
  await expect(result).toContainText("Load 15 into $t2");
  await expect.poll(wireCount).toBeLessThan(10);
});

test("edit, break and repair the MIPS CPU without losing the new program", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#/datapath");
  const click = async (name: string) => page.getByRole("button", { name, exact: true }).click();
  const result = page.locator("[data-instruction-result]");
  await click("Edit instruction");
  const number = page.getByRole("spinbutton", { name: "Number" });
  await number.fill("32768");
  await expect(page.getByRole("button", { name: "Apply & restart" })).toBeDisabled();
  await number.fill("7");
  await click("Apply & restart");
  await expect(result).toContainText("Set $t0 to 7");
  await click("Run to result");
  await expect(result).toContainText("Total in memory · 28");
  await click("Edit connections");
  await expect(page.getByLabel("Receiving input")).toHaveValue("bank.WD");
  await click("Disconnect wire");
  await expect(page.locator("[data-repair-path] polyline")).toHaveAttribute("points", /\d+,/);
  await expect(page.locator("[data-input-edit]")).toContainText("Expected 7");
  await click("Check program");
  await expect(page.locator("[data-check-input]")).toContainText("Registers");
  await selectView(page, "3D");
  await expect(page.locator(".scene3d [data-repair-path] polyline")).toHaveAttribute(
    "points",
    /\d+,/,
  );
  await click("Restore connection");
  await expect(page.locator("[data-repair-path]")).toHaveCount(0);
  await expect(page.locator("[data-input-edit]")).toContainText(
    "Matches Mini MIPS through cycle 25",
  );
  await click("Undo change");
  await expect(page.locator("[data-repair-path]")).toHaveCount(1);
  await click("Restore connection");
  await click("Done editing");
  await page.getByRole("button", { name: /Calculate Arithmetic/ }).click();
  await expect(result).toContainText("Inputs 0 and 7");
  await click("Fit path");
  await click("Run to result");
  await expect(result).toContainText("Total in memory · 28");
});

test("phone can change and repair a MIPS program in the compact panel", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/datapath");
  const click = async (name: string) => page.getByRole("button", { name, exact: true }).click();
  await click("Program");
  await click("Edit instruction");
  await page.getByRole("spinbutton", { name: "Number" }).fill("3");
  await click("Apply & restart");
  await click("Run to result");
  await expect(page.locator("[data-change-line]")).toContainText("Total in memory 6");
  await page.getByText("Explore and edit wiring").click();
  await click("Edit connections");
  await click("Disconnect wire");
  await expect(page.locator("[data-input-edit]")).toContainText("Expected 3");
  await click("Restore connection");
  await expect(page.locator("[data-input-edit]")).toContainText("Matches Mini MIPS");
  await click("Done editing");
  await page.locator('[data-machine-lab="mips"]').getByRole("button", { name: "Close" }).click();
  await expect(page.locator("[data-instruction-result]")).toContainText("Set $t0 to 3");
});

test("the MIPS return address clears the result at laptop height", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/#/datapath");
  await page.getByRole("button", { name: "Run to result", exact: true }).click();
  const result = page.locator("[data-instruction-result]");
  await expect(result).toContainText("Total in memory · 15");
  const address = page.locator("[data-transfer] b").filter({ hasText: "PC 28" });
  await expect(address).toBeVisible();
  await expect
    .poll(async () => {
      const box = (await result.boundingBox())!;
      return (await address.boundingBox())!.y - box.y - box.height;
    })
    .toBeGreaterThan(5);
});
