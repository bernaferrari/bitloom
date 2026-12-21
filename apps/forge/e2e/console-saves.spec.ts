import { test, expect } from "@playwright/test";

test("a repaired console travels to another browser profile with confirmation", async ({
  page,
  browser,
  baseURL,
}) => {
  await page.goto("/#/machine/repair");
  await page.getByRole("button", { name: "XOR", exact: true }).click();
  await page.locator("[data-repair] footer").getByRole("button", { name: "My console" }).click();
  await expect(page.locator("[data-equation]")).toHaveText("1+1=2");
  await page.getByRole("button", { name: "Saves", exact: true }).click();
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export all progress" }).click();
  const download = await downloading;
  const path = await download.path();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const other = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 } });
  try {
    const target = await other.newPage();
    await target.goto("/#/machine");
    await expect(target.locator("[data-equation]")).toHaveText("1+1=3");
    await target.getByRole("button", { name: "Saves", exact: true }).click();
    const menu = target.getByRole("dialog", { name: "Saves" });
    const choose = async () => {
      const file = target.waitForEvent("filechooser");
      await menu.getByRole("button", { name: "Import a save file" }).click();
      return file;
    };
    await (
      await choose()
    ).setFiles({ name: "broken.json", mimeType: "application/json", buffer: Buffer.from("{}") });
    await expect(menu.getByRole("alert")).toContainText("isn't a Forge save");
    await (await choose()).setFiles(path);
    await menu.getByRole("button", { name: "Cancel" }).click();
    await expect(target.locator("[data-equation]")).toHaveText("1+1=3");
    await (await choose()).setFiles(path);
    await expect(menu.getByRole("alert")).toContainText("replace your projects");
    await menu.getByRole("button", { name: "Replace progress" }).click();
    await expect(target.locator("[data-equation]")).toHaveText("1+1=2");
    await target.reload();
    await expect(target.locator("[data-equation]")).toHaveText("1+1=2");
  } finally {
    await other.close();
  }
});
