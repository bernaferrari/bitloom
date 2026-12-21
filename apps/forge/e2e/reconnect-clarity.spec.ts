import { visibleParts } from "./editor-controls";
import { expect, test, type Page } from "@playwright/test";
import { resolve } from "node:path";
async function state(page: Page) {
  return page.evaluate(async () => {
    const source = performance.getEntriesByType("resource").map(e => e.name).find(name => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor, engine } = await import(source);
    const s = editor.get();
    return { placingKind: s.placing?.kind, input: engine.getInput("source"), selection: s.selection as string[], wires: s.project.circuits[s.active].wires as { id: string; to: { part: string } }[] };
  });
}
test("switches do not flash selection and connected inputs lift their existing wire", async ({ page }, info) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); localStorage.setItem("forge:theme", "light"); });
  await page.goto("/#/");
  const project = { id: "reconnect", name: "Move a connection", main: "main", updatedAt: 0, circuits: { main: { id: "main", name: "Main", notes: [], parts: [
    { id: "source", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
    { id: "gate", kind: "not", x: 10, y: 0, rot: 0, props: {} },
    { id: "lamp", label: "Original light", kind: "led", x: 24, y: 0, rot: 0, props: {} },
    { id: "other", label: "New light", kind: "led", x: 24, y: 9, rot: 0, props: {} },
  ], wires: [{ id: "input", from: { part: "source", pin: "o" }, to: { part: "gate", pin: "i0" } }, { id: "output", from: { part: "gate", pin: "o" }, to: { part: "lamp", pin: "i" } }] } } };
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  await (await chooser).setFiles({ name: "reconnect.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
  const canvas = page.locator("svg.canvas");
  const gate = (await canvas.locator('[data-part="gate"] .cs-gate > path').first().boundingBox())!;
  await page.mouse.click(gate.x + gate.width / 2, gate.y + gate.height / 2);
  expect((await state(page)).selection).toEqual(["gate"]);
  const beforeInput = (await state(page)).input;
  const source = (await canvas.locator('[data-part="source"]').boundingBox())!;
  await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
  await page.mouse.down();
  expect((await state(page)).selection).toEqual(["gate"]);
  await page.mouse.up();
  expect((await state(page)).input).not.toBe(beforeInput);
  expect((await state(page)).selection).toEqual(["gate"]);
  const close = page.getByRole("button", { name: "Close panel", exact: true });
  if (await close.isVisible()) await close.click();
  const pin = async (part: string) => {
    const b = (await canvas.locator(`[data-part-of="${part}"][data-pin="i"]`).boundingBox())!;
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  };
  const a = await pin("lamp"), b = await pin("other");
  await page.mouse.move(a.x, a.y); await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 14 });
  const status = page.getByRole("status", { name: "Wire connection", exact: true });
  await expect(status).toHaveAttribute("data-wire-mode", "reattach");
  await expect(status).toContainText("Release to reconnect");
  await page.screenshot({ path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-reconnect-${info.project.name}.png`) });
  await page.keyboard.press("Escape"); await page.mouse.up();
  expect((await state(page)).wires).toEqual(project.circuits.main.wires);
  await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move(b.x, b.y, { steps: 14 }); await page.mouse.up();
  const after = await state(page);
  expect(after.wires).toHaveLength(2);
  expect(after.wires.find(w => w.id === "output")!.to.part).toBe("other");
  await page.keyboard.press("ControlOrMeta+z");
  expect((await state(page)).wires).toEqual(project.circuits.main.wires);
  // An explicit, keyboard-accessible alternative to guessing which endpoint to drag.
  const out = (await canvas.locator('[data-part-of="gate"][data-pin="o"]').boundingBox())!;
  await page.mouse.click((out.x + out.width / 2 + a.x) / 2, a.y);
  await expect(page.getByRole("combobox", { name: "To input", exact: true })).toBeVisible();
  await page.getByRole("combobox", { name: "To input", exact: true }).selectOption(JSON.stringify(["other", "i"]));
  expect((await state(page)).wires).toEqual(project.circuits.main.wires);
  await page.screenshot({ path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-explicit-reconnect-${info.project.name}.png`) });
  await page.getByRole("button", { name: "Reconnect", exact: true }).click();
  expect((await state(page)).wires.find(w => w.id === "output")!.to.part).toBe("other");
  await page.keyboard.press("ControlOrMeta+z");
  const body = (await canvas.locator('[data-part="gate"] .cs-gate > path').first().boundingBox())!;
  await page.mouse.click(body.x + body.width / 2, body.y + body.height / 2);
  await page.getByRole("button", { name: /Open circuit/ }).click();
  await expect(canvas.locator('[data-part].kind-nand')).toHaveCount(1);
  await page.screenshot({ path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-open-circuit-${info.project.name}.png`) });
  const parts = visibleParts(page);
  const search = parts.getByRole("searchbox");
  const groups = parts.getByRole("group", { name: "Part groups", exact: true });
  const desktop = await search.isVisible();
  if (desktop) await search.fill("Adder");
  else await groups.getByRole("button", { name: "Arithmetic", exact: true }).click();
  await expect(parts.getByRole("button", { name: "Adder", exact: true })).toBeVisible();
  if (desktop) await search.press("Enter");
  else await page.keyboard.press("1");
  expect((await state(page)).placingKind).toBe("add");
  await expect(page.getByRole("checkbox", { name: "Keep placing", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  if (desktop) await search.fill("XNOR");
  else await groups.getByRole("button", { name: "Logic", exact: true }).click();
  await expect(visibleParts(page).getByRole("button", { name: "XNOR", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Move a connection", exact: true })).toBeVisible();

});
