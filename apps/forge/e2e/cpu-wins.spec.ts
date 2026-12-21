import { test, expect } from "@playwright/test";

test("insert moves, retain the fastest CPU solution and return to a newer draft", async ({
  page,
}) => {
  await page.goto("/#/machine/play");
  const panel = page.locator("[data-arcade-program]");
  const source = panel.locator("textarea");
  const run = panel.getByRole("button", { name: "Run", exact: true });
  const map = panel.locator("[data-command-map] button");
  const result = panel.locator("[data-cpu-result]");
  const open = page.locator("[data-code-game]");
  await open.click();
  await source.fill("HALT()");
  await map.nth(1).click();
  await run.click();
  await expect(result).toContainText("Charges left · 1");
  await expect(panel.locator("[data-cpu-best] button")).toHaveCount(0);
  await panel.getByRole("button", { name: "Add move", exact: true }).click();
  await map.nth(2).click();
  const winner = "LDI(1, R0)\nOUT(R0)\nLDI(2, R0)\nOUT(R0)\nHALT()";
  await expect(source).toHaveValue(winner);
  await run.click();
  await expect(result).toContainText("4 instructions");
  await expect(page.locator("[data-pixel-victory]")).toBeVisible();
  await source.fill("LDI(0, R0)\n" + winner);
  await run.click();
  await expect(result).toContainText("5 instructions");
  await source.fill("HALT()");
  await page.reload();
  await open.click();
  await expect(source).toHaveValue("HALT()");
  await panel.getByRole("button", { name: "Best program · 4" }).click();
  await expect(source).toHaveValue(winner);
  await panel.getByRole("button", { name: "Back to draft" }).click();
  await expect(source).toHaveValue("HALT()");
  await panel.locator("select").selectOption("1");
  await expect(panel.locator("[data-cpu-best] button")).toHaveCount(0);
});

test("trace follows source lines through comments, jumps and rewind without moving focus", async ({
  page,
}) => {
  await page.goto("/#/machine/play");
  await page.locator("[data-code-game]").click();
  const panel = page.locator("[data-arcade-program]");
  const source = panel.locator("textarea");
  await source.fill("BR(finish)\n" + "| skipped\n".repeat(14) + "finish: HALT()");
  const step = panel.getByRole("button", { name: "Step", exact: true });
  await step.click();
  await expect(source).toHaveAttribute("data-active-line", "1");
  await step.click();
  await expect(source).toHaveAttribute("data-active-line", "16");
  await expect(panel.locator("code")).toContainText("Line 16");
  await expect(step).toBeFocused();
  expect(await source.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  await panel.getByRole("slider").press("ArrowLeft");
  await expect(source).toHaveAttribute("data-active-line", "1");
  expect(await source.evaluate((node) => node.scrollTop)).toBe(0);
});

test("read live registers while reusing a move and distinguish score from HALT", async ({
  page,
}) => {
  await page.goto("/#/machine/play");
  await page.locator("[data-code-game]").click();
  const lab = page.locator("[data-arcade-program]");
  await lab.locator("[data-arcade-help] summary").click();
  await expect(lab.locator("[data-arcade-help]")).toContainText("PC is the instruction address");
  await lab.locator("textarea").fill("LDI(1,R1)\nOUT(R1)\nLDI(2,R0)\nOUT(R0)\nHALT()");
  await lab.getByRole("button", { name: "Step", exact: true }).click();
  await expect(lab.locator("[data-written=true]")).toHaveText("R1 1");
  await lab.getByRole("slider").press("End");
  await expect(lab.locator("[data-cpu-result]")).toContainText("4 instructions");
  await expect(lab.locator("[data-cpu-scoring]")).toContainText("last charge");
  await expect(lab.locator("code")).toContainText("HALT()");
  await expect(lab.locator("[data-cpu-registers] span").first()).toHaveText("R0 2");
  await lab.getByRole("slider").press("Home");
  await expect(lab.locator("[data-cpu-registers] span").first()).toHaveText("R0 0");
});
