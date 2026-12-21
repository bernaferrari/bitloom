import { test, expect } from "@playwright/test";

test("save and compare a version, reload, restore, undo", async ({ page }) => {
  await page.goto("/#/machine/not");
  const designs = page.locator("[data-designs-trigger]");
  await designs.click();
  const dialog = page.locator("[data-designs]");
  await dialog.getByRole("textbox").fill("Before NAND");
  await dialog.getByRole("button", { name: "Save design" }).click();
  await expect(dialog.locator("[data-design-compare] section")).toHaveCount(2);
  await dialog.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Place NAND", exact: true }).click();
  const pos = async (id: string) =>
    (await page
      .locator('.pin-hit[data-part-of="io_' + id + '"]')
      .first()
      .boundingBox())!;
  const a = await pos("A"),
    y = await pos("Y");
  await page.mouse.click((a.x + y.x + a.width) / 2, (a.y + y.y + a.height) / 2);
  const gate = page.locator(".canvas .kind-nand");
  await expect(gate).toHaveCount(1);
  await page.reload();
  await expect(gate).toHaveCount(1);
  await designs.click();
  await expect(dialog.getByRole("heading", { name: "Before NAND" })).toBeVisible();
  await dialog.getByRole("button", { name: "Use this design" }).click();
  await expect(gate).toHaveCount(0);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(gate).toHaveCount(1);
});
