import { test, expect, type Page } from "@playwright/test";

async function debug(page: Page, name = "rvdebug") {
  await page.goto("/#/" + name);
  if (page.viewportSize()!.width < 1100)
    await page.locator("[data-machine-popup] > button").click();
  return page.locator("[data-machine-lab]");
}

test("trace the bad operand to its producer and compare the repaired instruction", async ({
  page,
}) => {
  const lab = await debug(page);
  const trace = lab.locator("[data-value-trace]");
  const timing = page.locator("[data-instruction-timing]");
  await expect(trace).toContainText("14 + 5 = 19");
  await expect(timing.locator("[data-issue]")).toHaveCount(2);
  await lab.getByText("Rewind to cycle 35").click();
  await expect(page.locator("[data-path-caption]")).toContainText("Memory had 28");
  await expect(page.locator("[data-forwarding-path]")).toHaveAttribute(
    "data-forwarding-path",
    "blocked",
  );
  await trace.locator("button[data-stale]").click();
  await expect(trace).toContainText("PC 4 · Pass 1");
  await trace.getByText("Back to cycle 35").click();
  await trace.getByRole("button", { name: "Trace x1 to PC 4 at cycle 34" }).click();
  await expect(trace).toContainText("14 + 14 = 28");
  await trace.getByText("Back to cycle 35").click();
  await expect(trace).toContainText("PC 8 · Pass 2");
  await lab.getByLabel("Forward from Memory").check();
  await expect(trace).toContainText("28 + 5 = 33");
  await expect(page.locator("[data-forwarding-path]")).toHaveAttribute(
    "data-forwarding-path",
    "forwarded",
  );
  await expect(lab.locator("[data-repair-result]")).toContainText("19 → 33");
  await expect(timing.locator("[data-issue]")).toHaveCount(0);
  await trace.getByLabel("Value format").selectOption("Hex");
  await expect(trace).toContainText("0x00000021");
  await trace.getByText("Edit this instruction").click();
  const code = lab.getByLabel("RISC-V assembly");
  await expect
    .poll(() =>
      code.evaluate((e: HTMLTextAreaElement) => e.value.slice(e.selectionStart, e.selectionEnd)),
    )
    .toBe("addi x2, x1, 5");
});

test("a passing program can hide a fault, then return to its original ROM with the fix", async ({
  page,
}) => {
  const lab = await debug(page, "riscv");
  await lab.getByLabel("Forward from Memory").uncheck();
  await expect(lab).toContainText("Writes match reference");
  await lab.getByText("Run CPU checks").click();
  await expect(lab.getByRole("status")).toContainText("2 of 7 passed");
  await expect(lab).toContainText("RAM[32] ← 40");
  await lab.getByText("Load Back-to-back adds").click();
  await expect(lab.locator("[data-rv-error]")).toContainText("x2 ← 6");
  await lab.getByLabel("Forward from Memory").check();
  await expect(lab.getByRole("status")).toContainText("7 of 7 passed");
  await lab.getByText("Return to my program").click();
  await expect(lab.getByLabel("Experiment")).toHaveValue("Cache conflicts");
  await expect(lab).toContainText("RAM[32] ← 40");
  await expect(lab.getByLabel("Forward from Memory")).toBeChecked();
});

test("follow a byte from a packed load through its store on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const lab = await debug(page, "riscv");
  await lab.getByLabel("Experiment").selectOption("Packed pixels");
  await lab.getByText("Last register").click();
  const trace = lab.locator("[data-value-trace]");
  await expect(trace).toContainText("RAM[17]");
  await trace.getByRole("button", { name: /Trace RAM\[17\]/ }).click();
  await expect(trace).toContainText("sb x7, 17(x0)");
  await expect
    .poll(() => trace.evaluate((el) => el.scrollWidth - el.clientWidth))
    .toBeLessThanOrEqual(1);
});

test("undo and redo replay the actual circuit at the inspected cycle", async ({ page }) => {
  const lab = await debug(page);
  await lab.getByText("Rewind to cycle 35").click();
  await lab.getByLabel("Forward from Memory").check();
  const stage = page.locator("[data-live-stage=alu]");
  await expect(stage).toContainText("= 33");
  await page.keyboard.press("Control+z");
  await expect(stage).toContainText("= 19");
  await expect(lab.locator("[data-hw-controls]")).toContainText("Cycle 35");
  await page.keyboard.press("Control+Shift+z");
  await expect(stage).toContainText("= 33");
  await lab.getByText("Live state", { exact: true }).click();
  await lab.getByRole("button", { name: "Trace current x1 value" }).click();
  await expect(lab.locator("[data-value-trace]")).toContainText("PC 4 · Pass 1");
});
