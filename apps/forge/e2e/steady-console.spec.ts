import { expect, test } from "@playwright/test";

test("the handheld stays still through movement, a win and program playback", async ({ page }) => {
  await page.goto("/#/machine");
  const unit = page.locator("[data-handheld]");
  await expect(unit).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const { x, y } = (await unit.boundingBox())!;
  async function fixed() {
    const box = (await unit.boundingBox())!;
    expect(Math.abs(box.y - y)).toBeLessThan(1);
    expect(Math.abs(box.x - x)).toBeLessThan(1);
  }
  await page.locator("[data-cart-cover=run]").click();
  await expect(page.locator("[data-coach]")).toBeVisible();
  await fixed();
  await page.locator("[data-handheld-key=right]").click();
  await expect(page.locator("[data-charge]")).toHaveCount(1);
  await fixed();
  await page.reload();
  await expect(page.locator("[data-charge]")).toHaveCount(1);
  await page.locator("[data-handheld-key=down]").click();
  await expect(page.locator("[data-winning-route]")).toBeVisible();
  await fixed();
  await page.locator("[data-record]").click();
  await expect(page.locator("[data-arcade-program]")).toBeVisible();
  await fixed();
  await page.getByRole("button", { name: "Step", exact: true }).click();
  await expect(page.locator("[data-move-caption]")).toContainText("LDI");
  await fixed();
});
test("rewind shows the actual input pair, supports keyboard and branches on new input", async ({
  page,
}) => {
  await page.goto("/#/machine");
  const tap = (key: string) => page.locator("[data-handheld-key=" + key + "]").click();
  await tap("a");
  await tap("b");
  const range = page.getByRole("slider", { name: "Input history" });
  const cases = page.locator("[data-case-cells] span");
  await expect(cases).toHaveCount(3);
  await range.press("Home");
  await expect(range).toHaveAttribute("aria-valuetext", /A=1, B=1/);
  await tap("b");
  await expect(cases).toHaveCount(2);
  await expect(cases.last()).toContainText("1+0");
  await expect(page.locator("[data-equation]")).toHaveText("1+0=1");
});

test("repair hands off to a working switch, then to an inverter", async ({ page }) => {
  await page.goto("/#/machine/repair");
  await page.getByRole("button", { name: "XOR", exact: true }).click();
  await page.getByRole("button", { name: "My console", exact: true }).click();
  const preview = page.locator("[data-light-preview]");
  await expect(preview).toContainText("A=1Y=1");
  await page.locator("[data-handheld-key=a]").click();
  await expect(preview).toContainText("A=0Y=0");
  await page.locator("[data-handheld-key=right]").click();
  await expect(preview).toContainText("A=0Y=1");
  await page.locator("[data-handheld-key=a]").click();
  await expect(preview).toContainText("A=1Y=0");
});
