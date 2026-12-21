import { openLegacyFlatGpu } from "./fixtures/legacy-flat-gpu";
import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { partBounds } from "../src/model/geometry";
import type { Project } from "../src/model/types";
import { buildScene } from "../src/canvas/scene";
import { cameraAction, selectView } from "./editor-controls";
import { chooseSignalMode, expectNoSignalTraffic, signalTraffic } from "./signal-modes";

test.use({ actionTimeout: 20_000 });

interface View3D { screenOf(x: number, y: number, height?: number): { x: number; y: number }; pose(): { anim: boolean; t: number[]; dir: number[]; vh: number } }
async function observe(page: Page) {
  return page.evaluate(async () => {
    const browser = window as Window & { signalScopeModule?: string };
    const source = browser.signalScopeModule ??= performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor, engine } = await import(source);
    const state = editor.get();
    return { project: state.project as Project, selection: state.selection as string[], past: state.past.length, future: state.future.length, camera: state.camera,
      runtime: { ticks: engine.ticks, v: [...engine.v], u: [...engine.u], version: engine.version, history: engine.history, states: engine.nodes.map((node: { state: Record<string, unknown> }) => node.state) },
      input: engine.getInput("a"), result: engine.value(engine.netAt("gate", "o", "out"), 1) };
  });
}
const settle = (page: Page) => expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose().anim)).toBe(false);
async function tap(page: Page, info: TestInfo, at: { x: number; y: number }) {
  if (info.project.use.hasTouch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
}
async function fit(page: Page, info: TestInfo, mode: string) {
  if (mode === "Schematic") await page.keyboard.press("Shift+Digit1");
  else { await cameraAction(page, "Fit circuit", !!info.project.use.hasTouch); await settle(page); }
}
async function partPoint(page: Page, mode: string, project: Project, id: string) {
  if (mode === "Schematic") {
    const body = (await page.locator(`.canvas [data-part="${id}"] .cv-lift`).boundingBox())!;
    return { x: body.x + body.width / 2, y: body.y + body.height / 2 };
  }
  const part = project.circuits[project.main]!.parts.find((candidate) => candidate.id === id)!;
  const bounds = partBounds(part, project);
  return page.evaluate(({ x, y }) => (window as unknown as { __forge3d: View3D }).__forge3d.screenOf(x, y, .12), { x: bounds.x + bounds.w / 2, y: bounds.y + bounds.h / 2 });
}
async function keys(page: Page, mode: string) {
  const attribute = mode === "Schematic" ? "data-signal-pin" : "data-signal-port";
  return page.locator(`${mode === "Schematic" ? "" : ".cs-signal3d-port"}[${attribute}]:visible`).evaluateAll((elements, name) => elements.map((element) => element.getAttribute(name)!).sort(), attribute);
}
const portKey = (mode: string, part: string, dir: string, pin: string) => mode === "Schematic" ? `${part}:${pin}` : `${part}:${dir}:${pin}`;
const value = (page: Page, mode: string, part: string, dir: string, pin: string) => page.locator(`[${mode === "Schematic" ? "data-signal-pin" : "data-signal-port"}="${portKey(mode, part, dir, pin)}"]:visible`);
async function capture(page: Page, info: TestInfo, name: string) {
  await page.mouse.move(0, 0);
  const path = info.outputPath(`${name}.png`); await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
}

async function clearSelection(page: Page, info: TestInfo, mode: string) {
  const close = page.locator('.cs-pro-workspace-panels[data-open="true"]').getByRole("button", { name: "Close panel", exact: true });
  if (await close.isVisible()) { if (info.project.use.hasTouch) await close.tap(); else await close.click(); }
  const canvas = (await page.locator(mode === "Schematic" ? ".canvas.cv-top" : ".scene3d-gl canvas").boundingBox())!;
  await tap(page, info, { x: canvas.x + 12, y: canvas.y + 12 });
  await expect.poll(async () => (await observe(page)).selection).toHaveLength(0);
  await expect.poll(() => keys(page, mode)).toHaveLength(0);
  await expectNoSignalTraffic(page, mode);
  await expect(page.locator(".cs-signal-focus-hint:visible, .cs-signal3d-context-hint:visible")).toHaveCount(0);
}

async function expectTrafficScope(page: Page, mode: string, wires: readonly string[], ports: readonly string[]) {
  for (let frame = 0; frame < 12; frame++) {
    await page.evaluate(() => new Promise(requestAnimationFrame));
    const traffic = await signalTraffic(page, mode);
    expect(traffic.captured.every((item) => wires.includes(item.wire))).toBe(true);
    expect(traffic.carriers.every((item) => item.part ? ports.includes(`${item.part}:${item.pin}`) : wires.includes(item.wire!))).toBe(true);
  }
}

async function expectSelectionClear(page: Page, mode: string) {
  await expect.poll(() => page.evaluate((mode) => {
    const root = document.querySelector<HTMLElement>(".editor")!, stage = document.querySelector(".stage")!.getBoundingClientRect();
    const panel = document.querySelector(".cs-pro-workspace-panels[data-open='true']")?.getBoundingClientRect();
    const raw = root.dataset.selectionBounds;
    if (!raw || !panel) return false;
    const bounds = JSON.parse(raw) as { x: number; y: number; w: number; h: number };
    const collides = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    const card = { x: panel.x - stage.x, y: panel.y - stage.y, w: panel.width, h: panel.height };
    if (collides(bounds, card)) return false;
    return [...document.querySelectorAll<HTMLElement>(mode === "Schematic" ? "[data-signal-pin]" : ".cs-signal3d-port:not([hidden])")].every((label) => {
      const box = label.getBoundingClientRect();
      return !collides({ x: box.x - stage.x, y: box.y - stage.y, w: box.width, h: box.height }, card);
    });
  }, mode)).toBe(true);
}

test("selected GPU gate shows only its own three values and one Inspector explanation across views", async ({ page }, info) => {
  test.setTimeout(150_000);
  const errors: string[] = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  await openLegacyFlatGpu(page);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  const baseline = await observe(page), shader = baseline.project.circuits[baseline.project.main]!.parts.find((part) => part.label === "shader")!;
  for (const mode of ["Schematic", "2.5D", "3D"] as const) {
    await selectView(page, mode, !!info.project.use.hasTouch); await fit(page, info, mode);
    await chooseSignalMode(page, "On selection", !!info.project.use.hasTouch);
    await clearSelection(page, info, mode);
    await tap(page, info, await partPoint(page, mode, baseline.project, shader.id));
    await expect.poll(async () => (await observe(page)).selection).toEqual([shader.id]);
    await expect(page.locator(".editor")).toHaveAttribute("data-inspected-parts", shader.id);
    await expect.poll(() => keys(page, mode)).toEqual([portKey(mode, shader.id, "in", "i0"), portKey(mode, shader.id, "in", "i1"), portKey(mode, shader.id, "out", "o")].sort());
    await expect(page.locator("[data-signal-observed-equation]:visible")).toHaveCount(1);
    await expect(page.locator(mode === "Schematic" ? "[data-signal-equation]" : ".cs-signal3d-equation:visible")).toHaveCount(0);
    await expectSelectionClear(page, mode);
    const attached = baseline.project.circuits[baseline.project.main]!.wires.filter((wire) => wire.from.part === shader.id || wire.to.part === shader.id).map((wire) => wire.id);
    await expectTrafficScope(page, mode, attached, [`${shader.id}:i0`, `${shader.id}:i1`, `${shader.id}:o`]);
    if (!info.project.use.hasTouch) await expect(page.locator(mode === "Schematic" ? ".hover-tip:visible" : ".v3-tip:visible")).toHaveCount(0);
    const idle = await page.evaluate(async (mode) => {
      const samples: { count: number; bounds: string | undefined }[] = [];
      for (let frame = 0; frame < 12; frame++) {
        await new Promise(requestAnimationFrame);
        samples.push({ count: [...document.querySelectorAll<HTMLElement>(mode === "Schematic" ? "[data-signal-pin]" : ".cs-signal3d-port:not([hidden])")].length, bounds: document.querySelector<HTMLElement>(".editor")!.dataset.selectionBounds });
      }
      return samples;
    }, mode);
    expect(idle.every((sample) => sample.count === 3)).toBe(true);
    expect(new Set(idle.map((sample) => sample.bounds)).size).toBe(1);
    const state = await observe(page);
    expect(state.runtime).toEqual(baseline.runtime); expect(state.project).toEqual(baseline.project);
    expect(state.past).toBe(baseline.past); expect(state.future).toBe(baseline.future);
    await capture(page, info, `signal-scope-${mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d"}-gate`);
    if (mode === "3D") {
      const pose = await page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose());
      await page.getByRole("button", { name: "Close panel", exact: true }).click();
      await expect(page.locator(".editor")).not.toHaveAttribute("data-inspected-parts");
      await expect(page.locator(".cs-signal3d-equation:visible")).toHaveCount(1);
      await expect.poll(() => keys(page, mode)).toHaveLength(3);
      const after = await page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose());
      expect(after.vh).toBeCloseTo(pose.vh, 8);
      after.t.forEach((value, index) => expect(value).toBeCloseTo(pose.t[index]!, 8));
      after.dir.forEach((value, index) => expect(value).toBeCloseTo(pose.dir[index]!, 8));
      await chooseSignalMode(page, "All signals", !!info.project.use.hasTouch);
      await expect.poll(() => keys(page, mode).then((visible) => visible.length)).toBeGreaterThan(3);
      expect((await observe(page)).runtime).toEqual(baseline.runtime);
    }
  }
  expect(errors).toEqual([]);
});

const fixture: Project = { id: "signal-scope-effects", name: "One thing at a time", main: "main", updatedAt: 1, circuits: { main: { id: "main", name: "Main", notes: [], parts: [
  { id: "a", kind: "switch", label: "Signal", x: 0, y: 9, rot: 0, props: {} },
  { id: "gate", kind: "or", label: "Either input", x: 17, y: 8, rot: 0, props: {} },
  { id: "lamp", kind: "led", label: "Result", x: 36, y: 9, rot: 0, props: {} },
  { id: "number", kind: "number", label: "Word", x: 0, y: -5, rot: 0, props: { bits: 4 } },
  { id: "split", kind: "split", label: "Bits", x: 21, y: -7, rot: 0, props: { bits: 4 } },
], wires: [
  { id: "input", from: { part: "a", pin: "o" }, to: { part: "gate", pin: "i0" } },
  { id: "result", from: { part: "gate", pin: "o" }, to: { part: "lamp", pin: "i" } },
  { id: "word", from: { part: "number", pin: "o" }, to: { part: "split", pin: "i" } },
] } } };

test("source selection shows immediate real consequences and wire selection only its exact endpoints", async ({ page }, info) => {
  test.setTimeout(150_000);
  const errors: string[] = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser"); await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "signal-scope.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue(fixture.name);
  const baseline = await observe(page);
  const route = buildScene(fixture.circuits.main!, fixture).wireById.get("word")!;
  const segment = route.pts.slice(1).map((point, index) => ({ a: route.pts[index]!, b: point })).sort((a, b) => Math.hypot(b.b.x - b.a.x, b.b.y - b.a.y) - Math.hypot(a.b.x - a.a.x, a.b.y - a.a.y))[0]!;
  const midpoint = { x: (segment.a.x + segment.b.x) / 2, y: (segment.a.y + segment.b.y) / 2 };
  for (const mode of ["Schematic", "2.5D", "3D"] as const) {
    await selectView(page, mode, !!info.project.use.hasTouch); await fit(page, info, mode);
    await clearSelection(page, info, mode);
    // Ordinary switch use selects and changes the real input immediately.
    await tap(page, info, await partPoint(page, mode, fixture, "a"));
    await expect.poll(async () => (await observe(page)).input).toBe(1);
    await expect.poll(() => keys(page, mode)).toEqual([portKey(mode, "a", "out", "o"), portKey(mode, "gate", "in", "i0"), portKey(mode, "gate", "out", "o")].sort());
    if (mode === "Schematic") await expect(value(page, mode, "gate", "out", "o")).toHaveAttribute("data-signal-value", "1");
    else await expect(value(page, mode, "gate", "out", "o")).toHaveText("Y 1");
    expect((await observe(page)).result).toEqual({ v: 1, u: 0 });
    await expect(page.locator("[data-gate-junction], [data-junction-part]")).toHaveCount(0);
    await expectTrafficScope(page, mode, ["input", "result"], ["a:o", "gate:i0", "gate:o", "lamp:i"]);
    await capture(page, info, `signal-scope-${mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d"}-source`);
    await tap(page, info, await partPoint(page, mode, fixture, "a"));
    await expect.poll(async () => (await observe(page)).input).toBe(0);
    expect((await observe(page)).result.u).toBe(1);
    if (mode === "Schematic") await expect(value(page, mode, "gate", "out", "o")).toHaveAttribute("data-signal-value", "X");
    else await expect(value(page, mode, "gate", "out", "o")).toHaveText("Y X");
    // This wire reaches a splitter: none of its four unrelated outputs may appear.
    const beforeWire = await observe(page);
    const close = page.locator('.cs-pro-workspace-panels[data-open="true"]').getByRole("button", { name: "Close panel", exact: true });
    if (await close.isVisible()) { if (info.project.use.hasTouch) await close.tap(); else await close.click(); }
    const at = mode === "Schematic" ? await page.locator(".canvas.cv-top").evaluate((canvas, point) => {
      const rect = canvas.getBoundingClientRect();
      return { x: rect.x + (point.x * 10 - point.camera.x) * point.camera.zoom, y: rect.y + (point.y * 10 - point.camera.y) * point.camera.zoom };
    // The shaft center is .009 (Scene3D.ribbon), distinct from the .028 sleeve-label anchor.
    }, { ...midpoint, camera: (await observe(page)).camera }) : await page.evaluate((point) => (window as unknown as { __forge3d: View3D }).__forge3d.screenOf(point.x, point.y, .009), midpoint);
    await tap(page, info, at);
    await expect.poll(async () => (await observe(page)).selection).toEqual(["word"]);
    await expect.poll(() => keys(page, mode)).toEqual([portKey(mode, "number", "out", "o"), portKey(mode, "split", "in", "i")].sort());
    await expectTrafficScope(page, mode, ["word"], ["number:o", "split:i"]);
    if (mode === "Schematic") {
      await expect(value(page, mode, "number", "out", "o")).toHaveAttribute("data-signal-value", "0000");
      await expect(value(page, mode, "split", "in", "i")).toHaveAttribute("data-signal-value", "0000");
    } else {
      await expect(value(page, mode, "number", "out", "o")).toHaveText(/0000$/);
      await expect(value(page, mode, "split", "in", "i")).toHaveText(/0000$/);
    }
    await capture(page, info, `signal-scope-${mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d"}-wire`);
    const after = await observe(page);
    expect(after.runtime).toEqual(beforeWire.runtime);
    expect(after.project).toEqual(baseline.project); expect(after.past).toBe(baseline.past); expect(after.future).toBe(baseline.future);
  }
  expect(errors).toEqual([]);
});
