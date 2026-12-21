import { test, expect } from "@playwright/test";

test("hear a gate, shift a rhythm and keep progress after reload", async ({ page }) => {
  await page.goto("/#/machine/play");
  await page.locator("[data-more-games] summary").click();
  await page.locator("[data-loops-link]").click();
  await expect(page).toHaveURL(/#\/machine\/loops$/);
  const lab = page.locator("[data-loops]");
  await lab.getByRole("button", { name: "Listen", exact: true }).click();
  await expect(lab.locator("[data-now=true]").first()).toBeVisible();
  await lab.getByRole("button", { name: "Target", exact: true }).click();
  await expect(
    lab.locator("[data-track-rack] button").first().locator("[data-on=true]"),
  ).toHaveCount(2);
  await lab.locator("[data-loop-ops] button").first().click();
  await expect(lab.getByRole("status")).toContainText("Complete");
  await lab.getByRole("button", { name: "Stop", exact: true }).click();
  await expect(lab.locator("[data-now=true]")).toHaveCount(0);
  await lab.locator("[data-checks] button").nth(4).click();
  await lab.locator("[data-loop-ops] button").first().click();
  for (let i = 0; i < 4; i++)
    await lab.getByRole("button", { name: "Shift B →", exact: true }).click();
  await expect(lab.getByRole("status")).toContainText("Complete");
  await page.reload();
  await expect(lab.locator("[data-checks] button").first()).toContainText("✓");
  await expect(lab.locator("[data-checks] button").nth(4)).toContainText("✓");
});
test("edit a drum, export the sound and swap mixes without losing the original", async ({
  page,
}) => {
  await page.goto("/#/machine/loops");
  const lab = page.locator("[data-loops]");
  await lab.getByRole("button", { name: "Studio", exact: true }).click();
  const pad = lab.getByRole("button", { name: "A 1", exact: true });
  await pad.click();
  await expect(pad).toHaveAttribute("aria-pressed", "false");
  await page.reload();
  await expect(pad).toHaveAttribute("aria-pressed", "false");
  const download = page.waitForEvent("download");
  await lab.getByRole("button", { name: "Save WAV" }).click();
  expect((await download).suggestedFilename()).toBe("Logic-Loops-108bpm.wav");
  await lab.getByRole("button", { name: "Open code" }).click();
  await lab.getByRole("textbox").fill("broken");
  await expect(lab.getByRole("alert")).toBeVisible();
  await lab.getByRole("textbox").fill("LG1-78" + "ffff000010".repeat(3));
  await lab.getByRole("button", { name: "Load mix" }).click();
  await lab.locator("[data-loop-next]").click();
  await expect(pad).toHaveAttribute("aria-pressed", "true");
  await lab.getByRole("button", { name: "Undo" }).click();
  await expect(pad).toHaveAttribute("aria-pressed", "false");
});

test("compile drum patterns, remix them and catch out-of-range notes", async ({ page }) => {
  await page.goto("/#/machine");
  await page.getByRole("button", { name: "Logic Loops", exact: true }).click();
  await page.getByRole("button", { name: "Mini-Beta", exact: true }).click();
  const program = page.locator("[data-beat-workbench]");
  const run = program.getByRole("button", { name: "Run & listen" });
  await expect(program.locator("textarea")).toHaveValue(/OUT\(R0\)/);
  await run.click();
  await expect(program.locator("[data-beat-readout]")).toBeVisible();
  await program.locator("select").selectOption("2");
  await run.click();
  await expect(page.locator("[data-beat-grid] [data-voice='2'] i").first()).toHaveAttribute(
    "data-on",
    "false",
  );
  await program.getByRole("button", { name: "Send to Studio" }).click();
  await expect(page.locator("[data-track-rack] [data-voice='2'] i").first()).toHaveAttribute(
    "data-on",
    "false",
  );
  await page.getByRole("button", { name: "Undo" }).click();
  await page.getByRole("button", { name: "Mini-Beta", exact: true }).click();
  await program.locator("textarea").fill("LDI(8, R0)\nOUT(R0)\nHALT()");
  await run.click();
  await expect(program.getByRole("alert")).toContainText("0 to 7");
  await page.reload();
  await page.getByRole("button", { name: "Mini-Beta", exact: true }).click();
  await expect(program.locator("textarea")).toHaveValue(/LDI\(8/);
});

test("paint a phrase on a phone and undo the entire stroke", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/#/machine/loops");
  await page.getByRole("button", { name: "Studio", exact: true }).click();
  const row = page.locator('[data-line="0"] button');
  await expect(row).toHaveCount(16);
  const before = await row.evaluateAll((nodes) =>
    nodes.map((el) => el.getAttribute("aria-pressed")),
  );
  const a = (await row.nth(1).boundingBox())!,
    b = (await row.nth(7).boundingBox())!;
  expect(a.width).toBeGreaterThanOrEqual(24);
  await page.mouse.move(a.x + a.width / 2, a.y + 10);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + 10);
  await page.mouse.up();
  await expect(page.locator('[data-line="0"] button[aria-pressed=true]').first()).toBeVisible();
  const read = () => row.evaluateAll((nodes) => nodes.map((el) => el.getAttribute("aria-pressed")));
  expect((await read()).slice(1, 8)).toEqual(Array(7).fill("true"));
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  expect(await read()).toEqual(before);
  const last = page.getByRole("button", { name: "A 16", exact: true });
  await last.press("Space");
  await expect(last).toHaveAttribute("aria-pressed", "true");
});
