import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import type { Project } from "../src/model/types";
import { cameraAction, openCircuitNavigator, selectView } from "./editor-controls";

type Point = { x: number; y: number };
type Hardware = { id: string; kind: string; at: Point; bounds: { x: number; y: number; width: number; height: number }; state: "low" | "high" | "unknown"; driven: boolean };
type SpatialView = { ioHardware(): Hardware[]; pose(): { anim: boolean }; state(): { drag: string | null } };
type Clip = { x: number; y: number; width: number; height: number };

const fixture: Project = { id: "io-hardware-proof", name: "Signals you can touch", main: "main", updatedAt: 1,
  circuits: { main: { id: "main", name: "Hardware", notes: [], parts: [
    { id: "power", kind: "switch", label: "Power", x: 0, y: 0, rot: 0, props: {} },
    { id: "green", kind: "led", label: "Green light", x: 12, y: 0, rot: 0, props: { color: "#34f5a0" } },
    { id: "rotated", kind: "switch", label: "Rotated switch", x: 0, y: 7, rot: 1, props: {} },
    { id: "amber", kind: "led", label: "Amber light", x: 12, y: 8, rot: 0, props: { color: "#ffb547" } },
    { id: "momentary", kind: "button", label: "Hold to light", x: 0, y: 15, rot: 0, props: {} },
    { id: "blue", kind: "led", label: "Blue light", x: 12, y: 15, rot: 0, props: { color: "#5aa9ff" } },
    { id: "floating", kind: "led", label: "No source · X", x: 18, y: 8, rot: 0, props: { color: "#b48cff" } },
  ], wires: [
    { id: "green-wire", from: { part: "power", pin: "o" }, to: { part: "green", pin: "i" } },
    { id: "amber-wire", from: { part: "rotated", pin: "o" }, to: { part: "amber", pin: "i" } },
    { id: "blue-wire", from: { part: "momentary", pin: "o" }, to: { part: "blue", pin: "i" } },
  ] } } };

const parentFixture: Project = { id: "io-hardware-parent", name: "Parent-driven controls", main: "main", updatedAt: 1,
  circuits: {
    main: { id: "main", name: "Parent", notes: [], parts: [
      { id: "parent", kind: "switch", label: "Parent power", x: 0, y: 0, rot: 0, props: {} },
      { id: "connected", kind: "chip", label: "Connected", x: 12, y: 0, rot: 0, props: { circuit: "child" } },
      { id: "unconnected", kind: "chip", label: "Unconnected", x: 12, y: 10, rot: 0, props: { circuit: "child" } },
    ], wires: [{ id: "drive", from: { part: "parent", pin: "o" }, to: { part: "connected", pin: "boundary" } }] },
    child: { id: "child", name: "Driven light", glyph: "IN", isChip: true, notes: [], parts: [
      { id: "boundary", kind: "switch", label: "Parent input", x: 0, y: 0, rot: 0, props: {} },
      { id: "child-light", kind: "led", label: "Observed light", x: 12, y: 0, rot: 0, props: { color: "#5aa9ff" } },
    ], wires: [{ id: "child-wire", from: { part: "boundary", pin: "o" }, to: { part: "child-light", pin: "i" } }] },
  } };

async function activate(target: Locator, touch: boolean) {
  if (touch) await target.tap(); else { await target.focus(); await target.press("Enter"); }
}
async function openFixture(page: Page, project: Project, touch: boolean) {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  const chooser = page.waitForEvent("filechooser");
  await activate(page.getByRole("button", { name: "Open file", exact: true }), touch);
  await (await chooser).setFiles({ name: "io-hardware.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
}
async function hardware(page: Page, id: string) {
  const item = await page.evaluate((key) => (window as unknown as { __forge3d: SpatialView }).__forge3d.ioHardware().find((part) => part.id === key), id);
  expect(item, `rendered hardware ${id}`).toBeDefined();
  return item!;
}
async function observed(page: Page) {
  return page.evaluate(async () => {
    const browser = window as Window & { ioHardwareEditorUrl?: string };
    const url = browser.ioHardwareEditorUrl ??= performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor, engine } = await import(url);
    const state = editor.get(), circuit = state.project.circuits[state.active];
    const values: Record<string, { v: number; u: number }> = {};
    for (const part of circuit.parts) {
      if (part.kind === "led") values[part.id] = engine.value(engine.netAt(part.id, "i", "in"), 1);
      if (part.kind === "switch" || part.kind === "button") values[part.id] = engine.value(engine.netAt(part.id, "o", "out"), 1);
    }
    return { project: JSON.stringify(state.project), past: state.past.length, future: state.future.length, active: state.active,
      runtime: { values, version: engine.version, ticks: engine.ticks, history: engine.history } };
  });
}
async function stateIs(page: Page, id: string, state: Hardware["state"], driven = false) {
  await expect.poll(async () => { const part = await hardware(page, id); return { state: part.state, driven: part.driven }; }).toEqual({ state, driven });
  await expect.poll(async () => (await observed(page)).runtime.values[id]).toEqual(state === "unknown" ? { v: 0, u: 1 } : { v: state === "high" ? 1 : 0, u: 0 });
}
async function fit(page: Page, mode: "2.5D" | "3D", touch: boolean) {
  await selectView(page, mode, touch);
  await cameraAction(page, "Fit circuit", touch);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d?: SpatialView }).__forge3d?.pose().anim)).toBe(false);
  await expect.poll(() => page.evaluate(() => typeof (window as unknown as { __forge3d?: SpatialView }).__forge3d?.ioHardware)).toBe("function");
}
async function closeInspector(page: Page, touch: boolean) {
  const close = page.locator('.cs-pro-workspace-panels[data-open="true"]').getByRole("button", { name: "Close panel", exact: true });
  if (await close.isVisible()) await activate(close, touch);
}
async function atCanvas(page: Page, at: Point) {
  expect(await page.locator(".scene3d-gl canvas").evaluate((canvas, p) => document.elementFromPoint(p.x, p.y) === canvas, at), "real control is unobscured").toBe(true);
}
async function clickHardware(page: Page, id: string, touch: boolean) {
  const at = (await hardware(page, id)).at;
  await atCanvas(page, at);
  if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
}
async function holdHardware(page: Page, id: string, touch: boolean) {
  const at = (await hardware(page, id)).at;
  await atCanvas(page, at);
  if (!touch) { await page.mouse.move(at.x, at.y); await page.mouse.down(); return async () => { await page.mouse.up(); }; }
  const session = await page.context().newCDPSession(page);
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ ...at, id: 1 }] });
  return async () => { await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await session.detach(); };
}
async function dragHardware(page: Page, id: string, touch: boolean) {
  const from = (await hardware(page, id)).at, to = { x: from.x + 65, y: from.y + 40 };
  await atCanvas(page, from);
  if (!touch) { await page.mouse.move(from.x, from.y); await page.mouse.down(); await page.mouse.move(to.x, to.y, { steps: 12 }); await page.mouse.up(); return; }
  const session = await page.context().newCDPSession(page);
  await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ ...from, id: 1 }] });
  for (let step = 1; step <= 12; step++) await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: from.x + (to.x - from.x) * step / 12, y: from.y + (to.y - from.y) * step / 12, id: 1 }] });
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await session.detach();
}
async function clipFor(page: Page, id: string): Promise<Clip> {
  const item = await hardware(page, id);
  await atCanvas(page, item.at);
  const radius = Math.max(4, Math.min(12, Math.min(item.bounds.width, item.bounds.height) * .2));
  return { x: Math.floor(item.at.x - radius), y: Math.floor(item.at.y - radius), width: Math.ceil(radius * 2), height: Math.ceil(radius * 2) };
}
async function pixels(page: Page, clip: Clip) {
  const source = `data:image/png;base64,${(await page.screenshot({ clip })).toString("base64")}`;
  return page.evaluate(async (url) => {
    const image = new Image(); image.src = url; await image.decode();
    const canvas = document.createElement("canvas"); canvas.width = image.width; canvas.height = image.height;
    const context = canvas.getContext("2d")!; context.drawImage(image, 0, 0);
    return [...context.getImageData(0, 0, canvas.width, canvas.height).data];
  }, source);
}
function difference(a: number[], b: number[]) {
  expect(a.length).toBe(b.length);
  return a.reduce((sum, channel, index) => sum + (index % 4 === 3 ? 0 : Math.abs(channel - b[index]!)), 0) / (a.length * .75);
}
async function capture(page: Page, info: TestInfo, name: string, holding = false) {
  expect(await page.evaluate(() => (window as unknown as { __forge3d: SpatialView }).__forge3d.state().drag)).toBe(holding ? "press" : null);
  // Clear the ordinary hover preview, while preserving the real held button in the high frame.
  if (!holding) {
    await page.mouse.move(page.viewportSize()!.width / 2, 24);
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  }
  const path = info.outputPath(`${name}.png`); await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images"); await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
}
async function enterChip(page: Page, id: string, touch: boolean) {
  await openCircuitNavigator(page, touch);
  const navigator = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  await navigator.getByRole("combobox", { name: "Component", exact: true }).selectOption(id);
  await activate(navigator.getByRole("button", { name: "Back to circuit", exact: true }), touch);
  await activate(page.locator('.cs-pro-properties-panel[data-contextual-inspector="true"]').getByRole("button", { name: /^Open chip\b/ }), touch);
  await cameraAction(page, "Fit circuit", touch);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: SpatialView }).__forge3d.pose().anim)).toBe(false);
  await closeInspector(page, touch);
}
async function parent(page: Page, touch: boolean) {
  await activate(page.locator(".crumbs").getByRole("button", { name: parentFixture.name, exact: true }), touch);
  await cameraAction(page, "Fit circuit", touch);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: SpatialView }).__forge3d.pose().anim)).toBe(false);
  await closeInspector(page, touch);
}

test("real switches and momentary buttons drive distinctive LEDs through low, high and low in both spatial views", async ({ page }, info) => {
  test.setTimeout(180_000);
  const touch = !!info.project.use.hasTouch, errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await openFixture(page, fixture, touch);
  const pixelEvidence = [];
  for (const mode of ["2.5D", "3D"] as const) {
    await fit(page, mode, touch);
    for (const id of ["power", "rotated", "momentary", "green", "amber", "blue"]) await stateIs(page, id, "low");
    await stateIs(page, "floating", "unknown");
    const before = await observed(page);
    await page.keyboard.down("Shift");
    try { await clickHardware(page, "power", touch); } finally { await page.keyboard.up("Shift"); }
    expect((await observed(page)).runtime).toEqual(before.runtime);
    await closeInspector(page, touch);
    await dragHardware(page, "power", touch);
    await expect.poll(async () => (await observed(page)).past).toBe(before.past + 1);
    await stateIs(page, "power", "low");
    await activate(page.getByRole("group", { name: "Commands", exact: true }).getByRole("button", { name: "Undo", exact: true }), touch);
    await expect.poll(async () => (await observed(page)).project).toBe(before.project);
    await closeInspector(page, touch);
    const baseline = await observed(page);
    const clips = Object.fromEntries(await Promise.all(["green", "amber", "blue"].map(async (id) => [id, await clipFor(page, id)] as const)));
    const low = Object.fromEntries(await Promise.all(Object.entries(clips).map(async ([id, clip]) => [id, await pixels(page, clip)] as const)));
    await capture(page, info, `io-hardware-${mode === "3D" ? "3d" : "iso"}-low`);
    await clickHardware(page, "power", touch); await stateIs(page, "green", "high"); await closeInspector(page, touch);
    await clickHardware(page, "rotated", touch); await stateIs(page, "amber", "high"); await closeInspector(page, touch);
    const release = await holdHardware(page, "momentary", touch);
    let high: Record<string, number[]>;
    try {
      await stateIs(page, "momentary", "high"); await stateIs(page, "blue", "high");
      high = Object.fromEntries(await Promise.all(Object.entries(clips).map(async ([id, clip]) => [id, await pixels(page, clip)] as const)));
      for (const id of Object.keys(clips)) expect(difference(low[id]!, high[id]!), `${mode}: ${id} actually paints high`).toBeGreaterThan(2);
      await capture(page, info, `io-hardware-${mode === "3D" ? "3d" : "iso"}-high`, true);
    } finally { await release(); }
    await stateIs(page, "blue", "low");
    await clickHardware(page, "rotated", touch); await stateIs(page, "amber", "low"); await closeInspector(page, touch);
    await clickHardware(page, "power", touch); await stateIs(page, "green", "low"); await closeInspector(page, touch);
    const lowAgain = Object.fromEntries(await Promise.all(Object.entries(clips).map(async ([id, clip]) => [id, await pixels(page, clip)] as const)));
    for (const id of Object.keys(clips)) expect(difference(high![id]!, lowAgain[id]!), `${mode}: ${id} actually paints low again`).toBeGreaterThan(2);
    await stateIs(page, "floating", "unknown");
    const after = await observed(page);
    expect(after.project).toBe(baseline.project); expect(after.past).toBe(baseline.past); expect(after.future).toBe(baseline.future);
    pixelEvidence.push({ mode, diffs: Object.keys(clips).map((id) => ({ id, lowHigh: difference(low[id]!, high![id]!), highLow: difference(high![id]!, lowAgain[id]!) })) });
    await capture(page, info, `io-hardware-${mode === "3D" ? "3d" : "iso"}-low-again`);
  }
  await info.attach("actual-lens-pixel-differences", { body: JSON.stringify(pixelEvidence, null, 2), contentType: "application/json" });
  expect(errors).toEqual([]);
});

test("placed input hardware shows its parent's zero, one and unknown and cannot override that parent", async ({ page }, info) => {
  test.setTimeout(180_000);
  const touch = !!info.project.use.hasTouch, errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await openFixture(page, parentFixture, touch);
  for (const mode of ["2.5D", "3D"] as const) {
    await fit(page, mode, touch);
    const original = await observed(page), samples: Record<string, number[]> = {};
    let clip: Clip | undefined;
    for (const state of ["low", "high", "unknown"] as const) {
      if (state === "high") { await clickHardware(page, "parent", touch); await stateIs(page, "parent", "high"); await closeInspector(page, touch); }
      if (state === "unknown") { await clickHardware(page, "parent", touch); await stateIs(page, "parent", "low"); await closeInspector(page, touch); }
      await enterChip(page, state === "unknown" ? "unconnected" : "connected", touch);
      await stateIs(page, "boundary", state, true); await stateIs(page, "child-light", state);
      const before = await observed(page);
      await clickHardware(page, "boundary", touch);
      expect((await observed(page)).runtime).toEqual(before.runtime);
      await closeInspector(page, touch);
      clip ??= await clipFor(page, "boundary");
      samples[state] = await pixels(page, clip);
      await capture(page, info, `io-hardware-${mode === "3D" ? "3d" : "iso"}-parent-${state}`);
      await parent(page, touch);
    }
    expect(difference(samples.low!, samples.high!), `${mode}: driven zero and one visibly differ`).toBeGreaterThan(2);
    expect(difference(samples.low!, samples.unknown!), `${mode}: driven unknown visibly differs from zero`).toBeGreaterThan(2);
    const after = await observed(page);
    expect(after.project).toBe(original.project); expect(after.past).toBe(original.past); expect(after.future).toBe(original.future);
  }
  expect(errors).toEqual([]);
});
