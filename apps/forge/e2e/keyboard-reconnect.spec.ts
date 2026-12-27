import { expect, test } from "@playwright/test";

test("edits both endpoints by name, cancels and undoes without canvas hit testing", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("forge:locale", "en"));
  await page.goto("/#/starter");
  await expect(page.locator("svg.canvas").first()).toBeVisible();
  const dialog = page.getByRole("dialog", { name: "Connect pins by name" });
  const wire = dialog.getByRole("combobox", { name: "Wire connection" });
  const source = dialog.getByRole("combobox", { name: "From output" });
  const destination = dialog.getByRole("combobox", { name: "To input" });
  const choose = async (select: typeof wire, text: RegExp) => {
    const option = select.locator("option").filter({ hasText: text }).first();
    const value = await option.getAttribute("value");
    await select.focus();
    await select.selectOption(value!);
  };

  await page.keyboard.press("Shift+w");
  await expect(wire).toBeFocused();
  await choose(source, /^A ·/);
  await choose(destination, /^Carry ·/);
  await expect(dialog.getByRole("status")).toContainText("Replaces");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page).toHaveURL(/#\/starter$/);

  await page.keyboard.press("Shift+w");
  await choose(source, /^A ·/);
  await choose(destination, /^Carry ·/);
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Replace connection" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#\/build$/);
  await page.keyboard.press("Shift+w");
  await choose(wire, /^A ·.*→ Carry ·/);
  await choose(source, /^B ·/);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Reconnect" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Shift+w");
  await expect(wire.locator("option").filter({ hasText: /^B ·.*→ Carry ·/ })).toHaveCount(1);
  await page.keyboard.press("Escape");
  await page.keyboard.press("ControlOrMeta+z");
  await page.keyboard.press("Shift+w");
  await expect(wire.locator("option").filter({ hasText: /^A ·.*→ Carry ·/ })).toHaveCount(1);
  await page.keyboard.press("Escape");
  await page.keyboard.press("ControlOrMeta+z");
  await expect(page).toHaveURL(/#\/starter$/);
});

test("a direct lab link, reload and Back agree about which example is open", async ({ page }) => {
  await page.goto("/#/starter");
  await expect(page.locator("svg.canvas").first()).toBeVisible();
  await page.goto("/#/junction");
  await expect(page).toHaveURL(/#\/junction\/20$/);
  await page.reload();
  await expect(page.locator("svg.canvas").first()).toBeVisible();
  await expect(page).toHaveURL(/#\/junction\/20$/);
  await page.goBack();
  await expect(page).toHaveURL(/#\/starter$/);
  await expect(page.locator("svg.canvas").first()).toBeVisible();
});
