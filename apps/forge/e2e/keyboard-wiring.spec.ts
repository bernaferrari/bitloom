import { expect, test } from "@playwright/test";

test("wires a real half adder with keyboard controls, live values and undo", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem("forge:locale", "en");
  });
  await page.goto("/");
  const example = page.getByRole("button", { name: "Open Half adder", exact: true });
  await example.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue("Half adder");

  const trigger = page.getByRole("button", { name: "Circuit navigator", exact: true });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  await expect(dialog).toBeVisible();
  const components = dialog.getByRole("combobox", { name: "Component", exact: true });
  await expect(components).toBeFocused();
  await expect(components.locator("option:checked")).toContainText("A");

  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Toggle A · 0", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(dialog.getByRole("button", { name: "Toggle A · 1", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Start wire at A o", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(dialog.locator(".cs-navigator-source")).toContainText("A · o");

  // Starting a wire immediately returns to component selection for the destination.
  await expect(components).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Cancel wire", exact: true })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(components).toBeFocused();
  // Native popup keyboard handling belongs to the OS. Use the browser's native
  // select action here; activation, wiring, history and modal focus use real keys.
  await components.selectOption({ index: 4 });
  await expect(components.locator("option:checked")).toContainText("Sum");
  await components.selectOption({ index: 5 });
  await expect(components.locator("option:checked")).toContainText("Carry");
  const value = dialog.getByLabel("Carry i value", { exact: true });
  await expect(value).toHaveText("0");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Replace connection to Carry i", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(components).toBeFocused();
  await expect(value).toHaveText("1");
  await expect(dialog.locator(".cs-navigator-source")).toHaveCount(0);

  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Disconnect Carry i", exact: true })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Undo", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(value).toHaveText("0");
  const redo = dialog.getByRole("button", { name: "Redo", exact: true });
  await redo.focus();
  await page.keyboard.press("Enter");
  await expect(value).toHaveText("1");

  await dialog.getByRole("button", { name: "Disconnect Carry i", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(components).toBeFocused();
  await expect(value).toHaveText("X");
  await dialog.getByRole("button", { name: "Undo", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(value).toHaveText("1");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  expect(errors).toEqual([]);
});

test("keeps long signal names and their wiring controls inside a phone-sized navigator", async ({ page }) => {
  const label = `KeyboardMatrixRowAddress_${"signal".repeat(18)}`;
  const fixture = {
    id: "navigator-long-label", name: "Long signal names", updatedAt: 1, main: "main",
    circuits: { main: { id: "main", name: "Main", notes: [], parts: [
      { id: "source", kind: "switch", label, x: 0, y: 0, rot: 0, props: {} },
      { id: "sink", kind: "led", label: "Lamp", x: 12, y: 0, rot: 0, props: {} },
    ], wires: [] } },
  };
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  const file = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await file).setFiles({ name: "long-label.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await page.locator(".topbar").getByRole("button", { name: "Schematic", exact: true }).click();
  await page.getByRole("button", { name: "Circuit navigator", exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  const dialog = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  const components = dialog.getByRole("combobox", { name: "Component", exact: true });
  await components.selectOption("source");
  const toggle = dialog.getByRole("button", { name: `Toggle ${label} · 0`, exact: true });
  await expect(toggle).toBeVisible();
  expect(await dialog.locator(".cs-navigator-dialog").evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  await dialog.getByRole("button", { name: `Start wire at ${label} o`, exact: true }).click();
  await expect(components).toBeFocused();
  await expect(dialog.locator(".cs-navigator-source")).toContainText(label);
  expect(await dialog.locator(".cs-navigator-dialog").evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  const cancel = dialog.getByRole("button", { name: "Cancel wire", exact: true });
  await expect(cancel).toBeInViewport();
  const bounds = (await cancel.boundingBox())!;
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(390);
  await components.selectOption("sink");
  await dialog.getByRole("button", { name: "Connect to Lamp i", exact: true }).click();
  await expect(dialog.getByLabel("Lamp i value", { exact: true })).toHaveText("0");
  await expect(dialog.getByRole("button", { name: "Undo", exact: true })).toBeEnabled();
});
