import { expect, test } from "@playwright/test";

test("play, build a gated cartridge and send it to a fresh console", async ({
  page,
  context,
  browser,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/#/machine/play");
  const pad = (key: string) => page.locator('[data-handheld-key="' + key + '"]');
  const charges = page.locator("[data-pixel-run] [data-charge]");
  await expect(charges).toHaveCount(2);
  await pad("right").click();
  await expect(charges).toHaveCount(1);
  await pad("b").click();
  await expect(charges).toHaveCount(2);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("[data-pixel-victory]")).toContainText("Clear!");
  await expect(page.getByText("Boards cleared · 1/8")).toBeVisible();
  await pad("a").click();
  await expect(page.locator("[data-pixel-hud]")).toContainText("2/8");
  await page.getByRole("button", { name: "Create a game" }).click();
  const designer = page.locator("[data-cartridge-editor]");
  const play = designer.locator("[data-cartridge-play]");
  await designer.locator('[data-paint="#"]').click();
  await designer.locator('[data-cell="1"]').click();
  await designer.locator('[data-cell="9"]').click();
  await expect(play).toBeDisabled();
  await designer.getByRole("button", { name: "Undo" }).click();
  await designer.locator('[data-paint="0"]').click();
  await designer.locator('[data-cell="1"]').click();
  await expect(play).toBeEnabled();
  await play.click();
  await expect(page).toHaveURL(/#\/machine\/play\/[0-5]{45}$/);
  await page.getByRole("button", { name: "Send puzzle" }).click();
  await expect(page.getByText("Link copied")).toBeVisible();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toBe(page.url());
  const recipient = await browser.newPage();
  try {
    await recipient.goto(link);
    const bolts = recipient.locator("[data-pixel-run] [data-charge]");
    await expect(bolts).toHaveCount(2);
    await recipient.keyboard.press("ArrowRight");
    await expect(bolts).toHaveCount(2);
    await recipient.keyboard.press("a");
    await expect(recipient.locator("[data-pixel-hud]")).toContainText("A = 0");
    await recipient.keyboard.press("ArrowRight");
    await expect(bolts).toHaveCount(1);
    await recipient.keyboard.press("ArrowDown");
    await expect(recipient.locator("[data-pixel-victory]")).toContainText("All clear!");
    await expect(recipient.getByText("Boards cleared · 0/8")).toBeVisible();
  } finally {
    await recipient.close();
  }
});
