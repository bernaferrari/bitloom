import { visibleParts } from "./editor-controls";
import { expect, test } from "@playwright/test";
import { resolve } from "node:path";

test("a light branches from a wire without interrupting its destination", async ({ page }, info) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); localStorage.setItem("forge:theme", "light"); });
  await page.goto("/#/");
  const project = { id: "branch", name: "Observe a signal", main: "main", updatedAt: 0, circuits: { main: { id: "main", name: "Main", notes: [], parts: [
    { id: "source", kind: "switch", x: 0, y: 0, rot: 0, props: {}, label: "A" },
    { id: "end", kind: "led", x: 24, y: 0, rot: 0, props: {}, label: "Y" },
    { id: "observer", kind: "led", x: 12, y: 8, rot: 0, props: {}, label: "Observe" },
  ], wires: [{ id: "trunk", from: { part: "source", pin: "o" }, to: { part: "end", pin: "i" } }] } } };
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  await (await chooser).setFiles({ name: "branch.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
  const canvas = page.locator("svg.canvas");
  const pin = async (part: string, id: string) => {
    const box = (await canvas.locator(`[data-part-of="${part}"][data-pin="${id}"]`).boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  const from = await pin("observer", "i"), a = await pin("source", "o"), b = await pin("end", "i");
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 16 });
  await expect(page.locator("[data-wire-branch-preview]")).toBeVisible();
  await page.mouse.up();
  await expect(page.getByRole("dialog", { name: "Add part" })).not.toBeVisible();
  await canvas.locator('[data-part="source"]').click();
  for (const id of ["end", "observer"]) await expect(canvas.locator(`[data-part="${id}"] [data-light-state]`)).toHaveAttribute("data-light-state", "high");
  await page.mouse.move(400, 80);
  await page.screenshot({ path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-wire-branch-${info.project.name}.png`) });
  await page.keyboard.press("ControlOrMeta+z");
  await expect(canvas.locator('[data-part="observer"] [data-light-state]')).toHaveAttribute("data-light-state", "unplugged");
  await expect(canvas.locator('[data-part="end"] [data-light-state]')).toHaveAttribute("data-light-state", "high");
  await visibleParts(page).getByRole("button", { name: "Light", exact: true }).click();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2);
  await expect(page.locator("[data-light-branch-preview]")).toBeVisible();
  await page.mouse.click((a.x + b.x) / 2, (a.y + b.y) / 2);
  await expect(canvas.locator(".kind-led")).toHaveCount(3);
  await expect(canvas.locator(".kind-led").last().locator("[data-light-state]")).toHaveAttribute("data-light-state", "high");
  await expect(canvas.locator('[data-part="end"] [data-light-state]')).toHaveAttribute("data-light-state", "high");
  await page.mouse.move(400, 80);
  await page.screenshot({ path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-light-placement-${info.project.name}.png`) });
  await page.keyboard.press("ControlOrMeta+z");
  await expect(canvas.locator(".kind-led")).toHaveCount(2);
  await page.keyboard.press("w");
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2);
  await page.mouse.down();
  await page.mouse.move(from.x, from.y, { steps: 16 });
  await expect(page.locator('[data-wire-status="connect"]')).toBeVisible();
  await page.mouse.up();
  await expect(canvas.locator('[data-part="observer"] [data-light-state]')).toHaveAttribute("data-light-state", "high");
  await page.keyboard.press("v");
  await page.keyboard.press("ControlOrMeta+z");
  await expect(canvas.locator('[data-part="observer"] [data-light-state]')).toHaveAttribute("data-light-state", "unplugged");
  const body = (await canvas.locator('[data-part="observer"]').boundingBox())!;
  await page.mouse.move(body.x + body.width / 2, body.y + body.height / 2);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 16 });
  await expect(page.locator('[data-indicator-attachment-preview]')).toBeAttached();
  await page.mouse.up();
  await expect(canvas.locator('[data-part="observer"] [data-light-state]')).toHaveAttribute("data-light-state", "high");
  await page.keyboard.press("ControlOrMeta+z");
  await expect(canvas.locator('[data-part="observer"] [data-light-state]')).toHaveAttribute("data-light-state", "unplugged");

});


test("a Display adopts a bus width and branch mismatches offer a splitter", async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const project = { id: "bus-tap", name: "Bus tap", main: "main", updatedAt: 0, circuits: { main: { id: "main", name: "Main", notes: [], parts: [
    { id: "source", kind: "number", x: 0, y: 0, rot: 0, props: { bits: 8 } },
    { id: "end", kind: "probe", x: 30, y: 0, rot: 0, props: { bits: 8 } },
    { id: "observer", kind: "led", x: 14, y: 10, rot: 0, props: {} },
  ], wires: [{ id: "trunk", from: { part: "source", pin: "o" }, to: { part: "end", pin: "i" } }] } } };
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  await (await chooser).setFiles({ name: "bus.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
  const canvas = page.locator("svg.canvas");
  const pin = async (part: string, id: string) => {
    const box = (await canvas.locator(`[data-part-of="${part}"][data-pin="${id}"]`).boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  const a = await pin("source", "o"), b = await pin("end", "i");
  const midpoint = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  await visibleParts(page).getByRole("button", { name: "Display", exact: true }).click();
  await page.mouse.move(midpoint.x, midpoint.y);
  await expect(page.locator("[data-light-branch-preview]")).toBeVisible();
  await page.mouse.click(midpoint.x, midpoint.y);
  await expect(canvas.locator(".kind-probe")).toHaveCount(2);
  await expect(page.locator('.cs-part-inspector button[aria-label="Bits: 8"]')).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ControlOrMeta+z");
  const start = await pin("observer", "i");
  await page.mouse.move(start.x, start.y); await page.mouse.down();
  await page.mouse.move(midpoint.x, midpoint.y, { steps: 16 });
  await expect(page.locator('[data-wire-status="width-mismatch"]')).toBeVisible();
  await page.mouse.up();
  await expect(page.locator(".cs-fit-offer")).toBeVisible();
  await page.locator(".cs-fit-offer").click();
  await expect(canvas.locator(".kind-split")).toHaveCount(1);
  await expect(canvas.locator('[data-part="end"]')).toBeVisible();
});
