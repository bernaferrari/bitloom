import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { selectView } from "./editor-controls";

test("XNOR opens as a live editable circuit of physical gates and undoes back to its symbol", async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const fixture = { id: "layers", main: "main", name: "Gate layers", updatedAt: 0, circuits: { main: { id: "main", name: "Main", notes: [],
    parts: [{ id: "gate", kind: "xnor", x: 8, y: 0, rot: 0, props: {} }, { id: "a", kind: "switch", x: 0, y: 0, rot: 0, props: {} }, { id: "b", kind: "switch", x: 0, y: 4, rot: 0, props: {} }, { id: "y", kind: "led", x: 18, y: 0, rot: 0, props: {} }],
    wires: [{ id: "a-in", from: { part: "a", pin: "o" }, to: { part: "gate", pin: "i0" } }, { id: "b-in", from: { part: "b", pin: "o" }, to: { part: "gate", pin: "i1" } }, { id: "out", from: { part: "gate", pin: "o" }, to: { part: "y", pin: "i" } }] } } };
  const chooser = page.waitForEvent("filechooser"); await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "gate-layers.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await page.locator('.canvas [data-part="gate"]').dblclick();
  await expect(page.locator('.canvas [data-part="g0"]')).toBeVisible();
  await expect(page.getByRole("button", { name: "Gate layers", exact: true })).toBeVisible();
  await selectView(page, "3D", false);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d?.relays().length ?? 0)).toBe(6);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d.pose().anim)).toBe(false);
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images"); await mkdir(directory, { recursive: true });
  await page.screenshot({ path: resolve(directory, "forge-xnor-editable-circuit.png") });
  await page.getByRole("button", { name: "Gate layers", exact: true }).click();
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await selectView(page, "Schematic", false);
  await expect(page.locator('.canvas [data-part="gate"].kind-xnor')).toBeVisible();
  await selectView(page, "3D", false);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d.pose().anim)).toBe(false);
  const target = await page.evaluate(() => (window as any).__forge3d.screenOf(10, 1.5, .05));
  await page.mouse.dblclick(target.x, target.y);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d?.relays().length ?? 0)).toBe(6);
});
