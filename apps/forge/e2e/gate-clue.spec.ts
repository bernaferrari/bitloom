import { expect, test } from "@playwright/test";

test("try the switches before revealing wiring, then pick and place a real part", async ({
  page,
}, info) => {
  await page.goto("/#/machine/and");
  const clue = page.locator("[data-gate-clue]");
  const press = async (name: string) => {
    const button = clue.getByRole("button", { name, exact: true });
    if (info.project.use.hasTouch) await button.tap();
    else await button.click();
  };
  await press("Try a clue");
  await expect(clue.getByRole("img")).toHaveCount(0);
  await press("A 0");
  await press("B 0");
  await expect(page.locator("[data-monitor]")).toContainText("A=1 B=1");
  await expect(clue.locator("[data-clue-switches] span")).toHaveText(["NAND 0", "AND 1"]);
  await press("Show wiring");
  await expect(clue.getByRole("img")).toHaveAccessibleName(/Y = 1/);
  await expect(clue.locator("[data-clue-parts] button")).toHaveText(["+ NAND"]);
  await press("A 1");
  await expect(clue.getByRole("img")).toHaveAccessibleName(/Y = 0/);
  const pins = page.locator('.pin-hit[data-pin="i0"]');
  await expect(pins).toHaveCount(0);
  await press("+ NAND");
  const a = await page.locator('.pin-hit[data-part-of="io_A"]').boundingBox();
  const y = await page.locator('.pin-hit[data-part-of="io_Y"]').boundingBox();
  if (!a || !y) throw new Error("Missing pins");
  const x = (a.x + y.x) / 2;
  if (info.project.use.hasTouch) await page.touchscreen.tap(x, y.y);
  else await page.mouse.click(x, y.y);
  await expect(pins).toHaveCount(1);
  await press("Hide wiring");
  await expect(clue.getByRole("img")).toHaveCount(0);
  await expect(pins).toHaveCount(1);
  await page.goto("/#/machine/or");
  await expect(clue).toHaveAttribute("data-gate-clue", "or");
  await expect(clue.getByRole("button", { name: "Try a clue" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await press("Try a clue");
  await expect(clue.getByRole("img")).toHaveCount(0);
});

test("phone wiring example keeps the inputs and output in reach", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/machine/xor");
  const clue = page.locator("[data-gate-clue]");
  await clue.getByRole("button", { name: "Try a clue" }).click();
  await clue.getByRole("button", { name: "Show wiring" }).click();
  await expect(clue.getByRole("button", { name: "+ NAND" })).toBeInViewport();
  await expect(clue.getByRole("img")).toBeInViewport({ ratio: 1 });
  const panel = await page.locator(".cs-spec").boundingBox();
  if (!panel) throw new Error("Missing level panel");
  for (const id of ["io_A", "io_B", "io_Y"]) {
    const pin = page.locator(`.pin-hit[data-part-of="${id}"]`);
    await expect(pin).toBeInViewport();
    expect((await pin.boundingBox())!.y).toBeGreaterThan(panel.y + panel.height);
  }
});
