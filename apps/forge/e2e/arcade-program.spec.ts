import { expect, test } from "@playwright/test";

test("execute, rewind, debug and restore separate game programs", async ({ page }) => {
  await page.goto("/#/machine/play");
  await page.locator("[data-code-game]").click();
  const panel = page.locator("[data-arcade-program]");
  const source = panel.locator("textarea");
  const start = panel.getByRole("button", { name: "Run", exact: true });
  const seek = panel.getByRole("slider");
  await start.click();
  await expect(page.locator("[data-pixel-victory]")).toBeVisible({ timeout: 12000 });
  await seek.press("Home");
  await expect(page.locator("[data-charge]")).toHaveCount(2);
  await panel.getByRole("button", { name: "Step", exact: true }).click();
  await panel.getByRole("button", { name: "Step", exact: true }).click();
  await expect(page.locator("[data-charge]")).toHaveCount(1);
  await panel.locator("select").selectOption("1");
  await source.fill("LDI(8, R0)\nOUT(R0)");
  await start.click();
  await expect(panel.getByRole("alert")).toContainText("OUT sent 8");
  await panel.locator("select").selectOption("0");
  await expect(source).toHaveValue(/LDI\(1, R0\)/);
  await panel.locator("select").selectOption("1");
  await expect(source).toHaveValue(/LDI\(8, R0\)/);
});

test("turn a manual route into editable code without replacing the player's program", async ({
  page,
}) => {
  await page.goto("/#/machine/play");
  const panel = page.locator("[data-arcade-program]");
  const code = panel.locator("textarea");
  await page.locator("[data-code-game]").click();
  await code.fill("HALT()");
  await page.locator("[data-missions]").getByRole("button", { name: "Close" }).click();
  for (const key of ["a", "b", "right", "down"])
    await page.locator('[data-handheld-key="' + key + '"]').click();
  await expect(page.locator("[data-pixel-victory]")).toBeVisible();
  await page.locator("[data-record]").click();
  const help = panel.locator("[data-arcade-help]");
  await expect(help.locator("summary")).toBeVisible();
  await help.locator("summary").click();
  await expect(help).toContainText("PC is the instruction address");
  await help.locator("summary").click();
  await expect(code).toHaveValue(
    "LDI(1, R0)\nOUT(R0)  | right\nLDI(2, R0)\nOUT(R0)  | down\nHALT()",
  );
  await panel.getByRole("button", { name: "Run", exact: true }).click();
  await expect(page.locator("[data-pixel-victory]")).toBeVisible();
  await code.focus();
  await code.evaluate((box: HTMLTextAreaElement) => box.setSelectionRange(5, 5));
  await code.press("Backspace");
  await code.press("0");
  await expect(code).toHaveValue("LDI(0, R0)\nOUT(R0)  | up\nLDI(2, R0)\nOUT(R0)  | down\nHALT()");
  expect(await code.evaluate((box: HTMLTextAreaElement) => box.selectionStart)).toBe(5);
  await code.fill("LDI(3, R0)\nOUT(R0)  | my note");
  await code.evaluate((box: HTMLTextAreaElement) => box.setSelectionRange(4, 5));
  await code.press("4");
  await expect(code).toHaveValue("LDI(4, R0)\nOUT(R0)  | my note");
  await page.locator("[data-missions]").getByRole("button", { name: "Close" }).click();
  await page.locator("[data-more-games] summary").click();
  await page.locator("[data-code-game]").click();
  await expect(code).toHaveValue("HALT()");
});

test("change a move, step through the matching instructions and leave freeform programs alone", async ({
  page,
}) => {
  await page.goto("/#/machine/code");
  const panel = page.locator("[data-arcade-program]");
  const box = panel.locator("textarea");
  const moves = panel.locator("[data-move-slot]");
  const keys = panel.locator("[data-command-map] button");
  const step = panel.getByRole("button", { name: "Step", exact: true });
  await expect(moves).toHaveText(["→", "↓"]);
  await moves.nth(1).click();
  await keys.nth(3).click();
  await expect(moves.nth(1)).toHaveText("←");
  await expect(box).toHaveAttribute("data-edit-line", "3");
  await expect(box).toHaveValue(
    "LDI(1, R0)\nOUT(R0)  | right\nLDI(3, R0)\nOUT(R0)  | left\nHALT()",
  );
  await step.click();
  await expect(panel.locator("[data-move-caption]")).toContainText("LDI stored 1");
  await expect(box).toHaveAttribute("data-active-line", "1");
  await expect(moves.first()).toHaveAttribute("aria-current", "step");
  await expect(page.locator("[data-charge]")).toHaveCount(2);
  await step.click();
  await expect(panel.locator("[data-move-caption]")).toContainText("OUT sent 1");
  await expect(page.locator("[data-charge]")).toHaveCount(1);
  await moves.nth(1).click();
  await panel.getByRole("button", { name: "Remove move" }).click();
  await expect(moves).toHaveCount(1);
  await expect(keys).toHaveCount(0);
  await panel.locator("[data-add-move]").click();
  await keys.nth(2).click();
  await expect(moves).toHaveText(["→", "↓"]);
  await expect(box).toHaveValue("LDI(1, R0)\nOUT(R0)  | right\nLDI(2, R0)\nOUT(R0)\nHALT()");
  const custom = "LDI(4, R0)\nOUT(R0)  | my flip\nHALT()";
  await box.fill(custom);
  await expect(moves).toHaveCount(0);
  await panel.locator("[data-add-move]").click();
  await keys.nth(1).click();
  await expect(box).toHaveValue("LDI(4, R0)\nOUT(R0)  | my flip\nLDI(1, R0)\nOUT(R0)\nHALT()");
});

test("move editing and instruction playback keep the controls in place", async ({ page }) => {
  await page.goto("/#/machine/code");
  const panel = page.locator("[data-arcade-program]");
  const slider = panel.getByRole("slider");
  const step = panel.getByRole("button", { name: "Step", exact: true });
  const keys = panel.locator("[data-command-map]");
  const box = panel.locator("textarea");
  const y = async () => [
    Math.round((await step.boundingBox())!.y),
    Math.round((await box.boundingBox())!.y),
  ];
  await expect(step).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const baseline = await y();
  await expect(keys).toBeHidden();
  await expect(panel.locator("[data-events] [data-sent=true]")).toHaveText(["→", "↓"]);
  await panel.locator("[data-move-slot]").first().click();
  await expect(keys).toBeVisible();
  expect(await y()).toEqual(baseline);
  await page.keyboard.press("Escape");
  await expect(keys).toBeHidden();
  await step.click();
  await expect(slider).toHaveAttribute("aria-valuetext", /LDI/);
  expect(await y()).toEqual(baseline);
  await slider.press("ArrowRight");
  await expect(slider).toHaveAttribute("aria-valuetext", /OUT.*right/);
  await expect(page.locator("[data-charge]")).toHaveCount(1);
  await slider.press("End");
  await expect(panel.locator("[data-cpu-result]")).toContainText("Run cleared");
  expect(await y()).toEqual(baseline);
  await slider.press("Home");
  await expect(page.locator("[data-charge]")).toHaveCount(2);
});

test("previewing a move keeps the win, then advance with a separate draft", async ({ page }) => {
  await page.goto("/#/machine/code");
  const panel = page.locator("[data-arcade-program]");
  const tape = panel.locator("[data-move-slot]");
  const add = panel.locator("[data-add-move]");
  const choices = panel.locator("[data-command-map] button");
  const trace = panel.getByRole("slider");
  const win = page.locator("[data-pixel-victory]");
  await panel.getByRole("button", { name: "Run", exact: true }).click();
  await expect(add).toBeDisabled();
  await expect(tape.first()).toBeDisabled();
  await expect(panel.locator("[data-move-caption]")).toContainText("LDI stored");
  await expect(panel.locator("[data-move-caption]")).not.toContainText("Step again");
  await expect(win).toBeVisible();
  await expect(add).toBeEnabled();
  await add.click();
  await expect(win).toBeVisible();
  await expect(trace).toHaveValue("5");
  await expect(choices).toHaveCount(6);
  await page.keyboard.press("Escape");
  await tape.nth(1).click();
  await expect(panel.locator("[data-remove-move]")).toHaveText("Remove move");
  await expect(panel).toContainText("Replace move 2");
  await expect(trace).toHaveValue("5");
  await choices.nth(2).click();
  await expect(win).toBeVisible();
  await expect(trace).toHaveValue("5");
  await expect(choices).toHaveCount(0);
  await panel.locator("[data-next-program]").click();
  await expect(panel.locator("select")).toHaveValue("1");
  await expect(panel.locator("textarea")).toHaveValue("HALT()");
  await choices.nth(0).click();
  await expect(choices).toHaveCount(0);
  await expect(tape).toHaveText(["↑"]);
  await add.click();
  await choices.nth(1).click();
  await expect(choices).toHaveCount(0);
  await expect(tape).toHaveText(["↑", "→"]);
  await panel.locator("select").selectOption("0");
  await expect(tape).toHaveText(["→", "↓"]);
});
test("all five moves fit without a clipped arrow on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 330, height: 754 });
  await page.goto("/#/machine/code");
  const panel = page.locator("[data-arcade-program]");
  await panel.locator("textarea").fill("LDI(1, R0)\nOUT(R0)\n".repeat(5) + "HALT()");
  await expect(panel.locator("[data-move-slot]")).toHaveCount(5);
  const rail = panel.locator("[data-move-track]");
  expect(await rail.evaluate((n) => n.scrollWidth - n.clientWidth)).toBeLessThanOrEqual(1);
  await panel.getByRole("slider").press("End");
  expect(await rail.evaluate((n) => n.scrollLeft)).toEqual(0);
});
