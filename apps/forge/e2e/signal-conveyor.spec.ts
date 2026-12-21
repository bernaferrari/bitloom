import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect as baseExpect, test, type Page, type TestInfo } from "@playwright/test";
import type { Project } from "../src/model/types";
import { cameraAction, selectView } from "./editor-controls";
import { chooseSignalMode } from "./signal-modes";

const expect = baseExpect.configure({ timeout: 20_000 });

type Mode = "Schematic" | "2.5D" | "3D";
type Point = { x: number; y: number };
type Carrier = { id: string; wire?: string; part?: string; pin?: string; sequence: number; text: string; binary: string; x: number; y: number; h: number; baseline?: boolean };
type DrawnCarrier = Carrier & { at: Point };
type Spatial = {
  pose(): { anim: boolean };
  screenOf(x: number, y: number, h?: number): Point;
  signals(): { carriers: Carrier[] };
  junctions(): { id: string; visible: boolean }[];
  relays(): { id: string; contacts: (number | string)[]; actualOutput: number | string }[];
  ioHardware(): { id: string; at: Point }[];
};
type Clip = { x: number; y: number; width: number; height: number };
const fixture: Project = { id: "signal-conveyor", name: "Watch a thought take shape", main: "main", updatedAt: 1,
  circuits: { main: { id: "main", name: "Main", notes: [], parts: [
    { id: "one", kind: "const", label: "Always 1", x: 0, y: 0, rot: 0, props: { bits: 1, value: 1 } },
    { id: "input", kind: "switch", label: "Try 0 or 1", x: 0, y: 8, rot: 0, props: {} },
    { id: "and", kind: "and", label: "Both", x: 8, y: 4, rot: 0, props: { bits: 1, inputs: 2 } },
    { id: "not", kind: "not", label: "Flip", x: 13, y: 11, rot: 0, props: { bits: 1 } },
    { id: "and-light", kind: "led", label: "Both result", x: 18, y: 3, rot: 0, props: { color: "#34f5a0" } },
    { id: "not-light", kind: "led", label: "Flipped result", x: 20, y: 8, rot: 0, props: { color: "#5aa9ff" } },
  ], wires: [
    { id: "high-input", from: { part: "one", pin: "o" }, to: { part: "and", pin: "i0" }, via: [{ x: 6, y: 1 }, { x: 6, y: 5 }] },
    { id: "low-input", from: { part: "input", pin: "o" }, to: { part: "and", pin: "i1" }, via: [{ x: 5, y: 9 }, { x: 5, y: 7 }] },
    { id: "and-light-wire", from: { part: "and", pin: "o" }, to: { part: "and-light", pin: "i" }, via: [{ x: 16, y: 6 }, { x: 16, y: 4 }] },
    { id: "gate-link", from: { part: "and", pin: "o" }, to: { part: "not", pin: "i0" }, via: [{ x: 16, y: 6 }, { x: 16, y: 9 }, { x: 11, y: 9 }, { x: 11, y: 12 }] },
    { id: "not-light-wire", from: { part: "not", pin: "o" }, to: { part: "not-light", pin: "i" }, via: [{ x: 18, y: 12 }, { x: 18, y: 9 }] },
  ] } } };

async function observed(page: Page) {
  return page.evaluate(async () => {
    const browser = window as Window & { conveyorModule?: string };
    const source = browser.conveyorModule ??= performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor, engine } = await import(source);
    const state = editor.get();
    const pin = (part: string, pin: string, dir: "in" | "out") => engine.value(engine.netAt(part, pin, dir), 1);
    return { project: state.project as Project, past: state.past.length as number, future: state.future.length as number,
      truth: { input: pin("input", "o", "out"), and: pin("and", "o", "out"), not: pin("not", "o", "out"), andLight: pin("and-light", "i", "in"), notLight: pin("not-light", "i", "in") },
      runtime: { version: engine.version, ticks: engine.ticks, waves: engine.waves, v: [...engine.v], u: [...engine.u], history: engine.history,
        states: engine.nodes.map((node: { key: string; state: Record<string, unknown> }) => ({ key: node.key, state: node.state })) } };
  });
}
async function sampleTraffic(page: Page, mode: Mode, duration: number): Promise<{ elapsed: number; drawn: DrawnCarrier[] }[]> {
  return page.evaluate(async ({ mode, duration }) => {
    const read = (): DrawnCarrier[] => {
      if (mode !== "Schematic") {
        const view = (window as unknown as { __forge3d: Spatial }).__forge3d;
        return view.signals().carriers.map((carrier) => ({ ...carrier, at: view.screenOf(carrier.x, carrier.y, carrier.h) }));
      }
      return [...document.querySelectorAll<SVGGElement>('[data-signal-carrier][display="inline"]')].map((element) => {
        const matrix = element.getScreenCTM()!, screen = new DOMPoint(0, 0).matrixTransform(matrix);
        const local = element.transform.baseVal.getItem(0).matrix;
        const id = element.getAttribute("data-signal-carrier")!, part = element.getAttribute("data-signal-carrier-part") ?? undefined;
        return { id, ...(part ? { part, pin: id.slice(part.length + 1) } : { wire: id }), sequence: Number(element.getAttribute("data-signal-carrier-sequence")),
          text: element.querySelector("text")?.textContent ?? "", binary: element.getAttribute("data-signal-value")!,
          x: local.e / 10, y: local.f / 10, h: 0, at: { x: screen.x, y: screen.y } };
      });
    };
    const start = performance.now(), frames: { elapsed: number; drawn: DrawnCarrier[] }[] = [];
    do {
      frames.push({ elapsed: performance.now() - start, drawn: read() });
      if (!duration) break;
      // Sample consecutive rendered frames inside the browser. Tool round trips can skip
      // an entire short gate lane under software WebGL and falsely report missing motion.
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
    } while (performance.now() - start < duration || frames.length < 12);
    return frames;
  }, { mode, duration });
}
async function carriers(page: Page, mode: Mode): Promise<DrawnCarrier[]> {
  return (await sampleTraffic(page, mode, 0))[0]!.drawn;
}
async function staticValues(page: Page, mode: Mode) {
  return page.evaluate((mode) => [...document.querySelectorAll<HTMLElement | SVGElement>(mode === "Schematic" ? "[data-signal-pin]" : "[data-signal-port]")]
    .filter((element) => { const box = element.getBoundingClientRect(); return box.width > 0 && box.height > 0; })
    .map((element) => ({ id: element.getAttribute(mode === "Schematic" ? "data-signal-pin" : "data-signal-port"), value: mode === "Schematic" ? element.getAttribute("data-signal-value") : element.textContent?.trim() }))
    .sort((a, b) => a.id!.localeCompare(b.id!)), mode);
}
async function closeInspector(page: Page, touch: boolean) {
  const panel = page.locator('.cs-pro-workspace-panels[data-open="true"]');
  if (!await panel.isVisible()) return;
  const close = panel.getByRole("button", { name: "Close panel", exact: true });
  if (touch) await close.tap(); else await close.click();
  await expect(panel).toBeHidden();
}
async function clearSelection(page: Page, mode: Mode, touch: boolean) {
  await closeInspector(page, touch);
  const box = (await page.locator(mode === "Schematic" ? ".canvas" : ".scene3d-gl canvas").boundingBox())!;
  const at = { x: box.x + 16, y: box.y + 16 };
  if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
  await closeInspector(page, touch);
  await page.mouse.move(page.viewportSize()!.width / 2, 24);
}
async function readableGateFaces(page: Page, mode: Mode, touch: boolean) {
  if (mode === "Schematic") return;
  const visible = () => page.evaluate(() => {
    const view = (window as unknown as { __forge3d: Spatial }).__forge3d;
    return [...view.junctions().filter(face => face.visible).map(face => face.id), ...view.relays().map(relay => relay.id)].sort();
  });
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  for (let attempt = 0; attempt < 6 && (await visible()).length < 2; attempt++) {
    await cameraAction(page, "Zoom in", touch);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: Spatial }).__forge3d.pose().anim)).toBe(false);
  }
  await expect.poll(visible).toEqual(["and", "not"]);
}
async function unobscuredSpatialValues(page: Page, mode: Mode, notInput: 0 | 1) {
  if (mode === "Schematic") return;
  const dock = page.locator(".cs-3d-construction-dock");
  await expect(dock).toBeVisible();
  await expect.poll(() => page.evaluate(() => {
    const dock = document.querySelector(".cs-3d-construction-dock")!.getBoundingClientRect();
    return [...document.querySelectorAll<HTMLElement>(".cs-signal3d-port:not([hidden]), .cs-signal3d-equation:not([hidden])")]
      .filter((label) => label.getClientRects().length > 0)
      .flatMap((label) => {
        const bounds = label.getBoundingClientRect();
        const overlap = Math.min(bounds.right, dock.right) > Math.max(bounds.left, dock.left) && Math.min(bounds.bottom, dock.bottom) > Math.max(bounds.top, dock.top);
        return overlap ? [{ part: label.dataset.signalPart, text: label.textContent }] : [];
      });
  }), { message: "visible signal callouts must avoid the actual construction dock" }).toEqual([]);
  const expected = `NOT ${notInput} → ${notInput ^ 1}`;
  const inspector = page.locator(`.cs-inspector-signals [data-signal-observed-equation="${expected}"]:visible`);
  if (await inspector.count()) { await expect(inspector).toBeVisible(); return; }
  const equation = page.locator('.cs-signal3d-equation[data-signal-part="not"]:visible');
  await expect(equation, "the narrow NOT face shows a symbol, so its full rule needs a readable fallback").toHaveText(expected);
  await expect(equation).toBeInViewport({ ratio: 1 });
  expect(await equation.evaluate((label) => parseFloat(getComputedStyle(label).fontSize))).toBeGreaterThanOrEqual(10);
}
async function toggleInput(page: Page, mode: Mode, touch: boolean) {
  const at = mode === "Schematic" ? await page.locator('.canvas [data-part="input"] .cv-lift > g').evaluate((element) => {
    const p = new DOMPoint(20, 10).matrixTransform((element as SVGGElement).getScreenCTM()!);
    return { x: p.x, y: p.y };
  }) : await page.evaluate(() => (window as unknown as { __forge3d: Spatial }).__forge3d.ioHardware().find((item) => item.id === "input")!.at);
  expect(await page.evaluate(({ mode, at }) => {
    const canvas = document.querySelector(mode === "Schematic" ? ".canvas" : ".scene3d-gl canvas");
    const target = document.elementFromPoint(at.x, at.y);
    return !!canvas && !!target && canvas.contains(target);
  }, { mode, at }), "the real source must be unobscured").toBe(true);
  if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
  await clearSelection(page, mode, touch);
}
function moved(frames: Awaited<ReturnType<typeof sampleTraffic>>, inside: boolean) {
  const first = new Map<string, Point>();
  for (const { drawn } of frames) for (const item of drawn) {
    if (!!item.part !== inside) continue;
    const key = `${item.id}:${item.sequence}`, previous = first.get(key);
    if (previous && Math.hypot(item.at.x - previous.x, item.at.y - previous.y) > 3) return true;
    first.set(key, previous ?? item.at);
  }
  return false;
}
function expectedTruth(input: number) {
  const value = (v: number) => ({ v, u: 0 });
  return { input: value(input), and: value(input), not: value(input ^ 1), andLight: value(input), notLight: value(input ^ 1) };
}
function clipAround(page: Page, points: Point[]): Clip {
  const size = page.viewportSize()!;
  expect(points.length).toBeGreaterThan(0);
  const x = Math.max(0, Math.floor(Math.min(...points.map((at) => at.x)) - 16));
  const y = Math.max(0, Math.floor(Math.min(...points.map((at) => at.y)) - 16));
  return { x, y, width: Math.min(size.width - x, Math.ceil(Math.max(...points.map((at) => at.x)) + 16) - x), height: Math.min(size.height - y, Math.ceil(Math.max(...points.map((at) => at.y)) + 16) - y) };
}
async function pixels(page: Page, clips: Clip[]) {
  // One readback captures every region in the same real rendered frame. Concurrent
  // screenshots of one software WebGL surface serialize expensive GPU readbacks.
  const png = await page.screenshot({ timeout: 30_000 });
  const regions = await page.evaluate(async ({ source, clips }) => {
    const image = new Image(); image.src = source; await image.decode();
    return clips.map((clip) => {
      const canvas = document.createElement("canvas"); canvas.width = clip.width; canvas.height = clip.height;
      const context = canvas.getContext("2d")!;
      context.drawImage(image, clip.x, clip.y, clip.width, clip.height, 0, 0, clip.width, clip.height);
      return { rgba: [...context.getImageData(0, 0, canvas.width, canvas.height).data], png: canvas.toDataURL("image/png").split(",")[1]! };
    });
  }, { source: `data:image/png;base64,${png.toString("base64")}`, clips });
  return regions.map((region) => ({ rgba: region.rgba, png: Buffer.from(region.png, "base64") }));
}
function difference(a: number[], b: number[]) {
  expect(a.length).toBe(b.length);
  let sum = 0, changed = 0, changedSum = 0;
  for (let i = 0; i < a.length; i += 4) {
    const delta = Math.abs(a[i]! - b[i]!) + Math.abs(a[i + 1]! - b[i + 1]!) + Math.abs(a[i + 2]! - b[i + 2]!);
    sum += delta;
    if (delta > 48) { changed++; changedSum += delta; }
  }
  return { mean: sum / (a.length * .75), changed, contrast: changedSum / Math.max(1, changed * 3) };
}
async function evidence(page: Page, info: TestInfo, name: string) {
  const path = info.outputPath(`${name}.png`); await page.screenshot({ path, timeout: 30_000 });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images"); await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-signal-conveyor-${name}-${info.project.name.replace("chromium-", "")}.png`));
}

for (const mode of ["Schematic", "2.5D", "3D"] as const) test(`${mode}: direction markers follow bent wires while live values remain independent of motion`, async ({ page }, info) => {
  test.setTimeout(300_000);
  page.setDefaultTimeout(10_000);
  const touch = !!info.project.use.hasTouch, errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  // Override the shared browser context's reduced-motion default before the app reads matchMedia.
  await page.emulateMedia({ reducedMotion: "no-preference" });
  expect(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)).toBe(false);
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "signal-conveyor.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await chooseSignalMode(page, "All signals", touch);
  if (mode === "Schematic") await page.getByRole("button", { name: "Zoom to fit", exact: true }).click();
  else {
    await selectView(page, mode, touch);
    const graphics = await page.locator(".scene3d-gl canvas").evaluate((canvas: HTMLCanvasElement) => {
      const gl = canvas.getContext("webgl2")!;
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      return { name: String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)), antialias: gl.getContextAttributes()!.antialias };
    });
    if (/swiftshader|llvmpipe|software|softpipe/i.test(graphics.name)) expect(graphics.antialias, "software graphics must actually allocate the lightweight context").toBe(false);
    // Software WebGL shader compilation can outlast the normal control timeout.
    await expect(page.getByRole("group", { name: "Camera", exact: true }).getByRole("button", { name: "Fit circuit", exact: true })).toBeEnabled({ timeout: 20_000 });
    await cameraAction(page, "Fit circuit", touch);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: Spatial }).__forge3d.pose().anim)).toBe(false);
  }
  await clearSelection(page, mode, touch);
  await readableGateFaces(page, mode, touch);
  await expect.poll(async () => (await observed(page)).truth).toEqual(expectedTruth(0));
  await unobscuredSpatialValues(page, mode, 0);
  await expect.poll(async () => (await carriers(page, mode)).length).toBeGreaterThan(0);
  const original = await observed(page), suffix = mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d";
  const steady = await sampleTraffic(page, mode, 4_800), all = steady.flatMap((frame) => frame.drawn), late = steady.filter((frame) => frame.elapsed >= 4_000).flatMap((frame) => frame.drawn);
  await info.attach("steady-frames", { contentType: "application/json", body: JSON.stringify(steady) });
  expect(late.length, "traffic continues beyond the original one-trip duration").toBeGreaterThan(0);
  expect(Math.max(...late.map((item) => item.sequence))).toBeGreaterThan(Math.max(...steady[0]!.drawn.map((item) => item.sequence)));
  if (mode === "Schematic") expect(new Set(all.filter(item => item.part).map(item => item.part))).toEqual(new Set(["and", "not"]));
  else {
    // Physical relays use input coils and powered contacts, not consumable bit tokens inside the housing.
    expect(all.filter(item => item.part)).toEqual([]);
    expect(await page.evaluate(() => (window as unknown as { __forge3d: Spatial }).__forge3d.relays().map(relay => ({ id: relay.id, contacts: relay.contacts, output: relay.actualOutput })))).toEqual([
      { id: "and", contacts: [1, 0], output: 0 }, { id: "not", contacts: [1], output: 1 },
    ]);
  }
  expect(new Set(all.map((item) => item.binary))).toEqual(new Set(["0", "1"]));
  expect(moved(steady, false), "the same drawn wire carrier moves through space").toBe(true);
  if (mode === "Schematic") expect(moved(steady, true), "the same drawn carrier moves inside a schematic gate").toBe(true);
  const bent = all.filter((item) => item.wire === "high-input" && !item.part);
  expect(Math.max(...bent.map((item) => item.x)) - Math.min(...bent.map((item) => item.x)), "wire traffic follows the horizontal leg").toBeGreaterThan(2);
  expect(Math.max(...bent.map((item) => item.y)) - Math.min(...bent.map((item) => item.y)), "wire traffic follows the vertical leg").toBeGreaterThan(2);
  expect((await observed(page)).runtime).toEqual(original.runtime);
  await evidence(page, info, `zero-${suffix}`);

  // A readable close-up may put the source outside a portrait viewport. Fit to operate
  // its actual control, then return to the same bounded readable circuit detail.
  if (mode !== "Schematic") {
    await cameraAction(page, "Fit circuit", touch);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: Spatial }).__forge3d.pose().anim)).toBe(false);
  }
  await toggleInput(page, mode, touch);
  await readableGateFaces(page, mode, touch);
  await expect.poll(async () => (await observed(page)).truth).toEqual(expectedTruth(1));
  await unobscuredSpatialValues(page, mode, 1);
  const changed = await observed(page), seen = new Set<string>();
  await expect.poll(async () => {
    for (const carrier of await carriers(page, mode)) seen.add(`${carrier.id}=${carrier.binary}`);
    return (mode === "Schematic" ? ["low-input=1", "and:o=1", "not:o=0", "not-light-wire=0"] : ["low-input=1", "and-light-wire=1", "not-light-wire=0"]).every(key => seen.has(key));
  }, { timeout: 12_000, intervals: [83, 83, 83] }).toBe(true);
  expect(changed.project).toEqual(original.project); expect(changed.past).toBe(original.past); expect(changed.future).toBe(original.future);
  expect((await observed(page)).runtime).toEqual(changed.runtime);
  await evidence(page, info, `one-${suffix}`);

  // Use the drawn routes' bounded footprint, rather than racing one short-lived glyph's position.
  // Several native frames cover a full admission interval, even on a software WebGL renderer.
  const clips = [clipAround(page, bent.map(item => item.at)), ...(mode === "Schematic" ? [clipAround(page, all.filter(item => item.part === "and").map(item => item.at))] : [])];
  const beforePixels: Awaited<ReturnType<typeof pixels>>[] = [];
  for (let frame = 0; frame < 8; frame++) {
    beforePixels.push(await pixels(page, clips));
    await page.waitForTimeout(83);
  }
  const labels = await staticValues(page, mode), beforeReduced = await observed(page);
  expect(labels.length).toBeGreaterThan(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(async () => (await carriers(page, mode)).length).toBe(0);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const afterPixels = await pixels(page, clips);
  const deltas = clips.map((_, index) => beforePixels.map((frame) => ({ ...difference(frame[index]!.rgba, afterPixels[index]!.rgba), png: frame[index]!.png })).sort((a, b) => b.changed - a.changed)[0]!);
  for (const [index, name] of (mode === "Schematic" ? ["wire", "gate"] : ["wire"]).entries()) {
    expect(deltas[index]!.changed, `${name} traffic contributes actual contrasting pixels`).toBeGreaterThan(8);
    // Narrow channel inlays should contrast locally, not fill the old floating-label footprint.
    expect(deltas[index]!.contrast, `${name} direction markers contrast against their cable`).toBeGreaterThan(24);
    await info.attach(`${name}-carrier-pixels`, { body: deltas[index]!.png, contentType: "image/png" });
    await info.attach(`${name}-static-pixels`, { body: afterPixels[index]!.png, contentType: "image/png" });
  }
  expect(await staticValues(page, mode)).toEqual(labels);
  await unobscuredSpatialValues(page, mode, 1);
  expect((await observed(page)).runtime).toEqual(beforeReduced.runtime);
  await evidence(page, info, `reduced-${suffix}`);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(async () => (await carriers(page, mode)).length).toBeGreaterThan(0);
  expect((await observed(page)).runtime).toEqual(beforeReduced.runtime);
  await info.attach("conveyor-observations", { contentType: "application/json", body: JSON.stringify({ frames: steady.length, initial: steady[0], lateSequences: [...new Set(late.map((item) => item.sequence))], parts: [...new Set(all.map((item) => item.part).filter(Boolean))], afterInput: [...seen], pixelDeltas: deltas.map(({ mean, changed }) => ({ mean, changed })) }) });
  // Reversing the switch must not leave historical 1s moving through an already-low gate.
  if (mode !== "Schematic") {
    await cameraAction(page, "Fit circuit", touch);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: Spatial }).__forge3d.pose().anim)).toBe(false);
  }
  await toggleInput(page, mode, touch);
  await expect.poll(async () => (await observed(page)).truth).toEqual(expectedTruth(0));
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const live = await carriers(page, mode);
  expect(live.length).toBeGreaterThan(0);
  for (const carrier of live) {
    const expected = carrier.part === "and" ? carrier.pin === "i0" ? "1" : "0"
      : carrier.part === "not" ? carrier.pin === "o" ? "1" : "0"
      : carrier.wire === "high-input" ? "1"
      : carrier.wire === "not-light-wire" ? "1" : "0";
    expect(carrier.binary, `current value on ${carrier.id}, without invented path delay`).toBe(expected);
  }
  await evidence(page, info, `live-off-${suffix}`);

  // Slow propagation is a causal gate-by-gate model, paused until explicitly advanced.
  await page.getByRole("button", { name: "Analyze", exact: true }).click();
  await page.getByRole("button", { name: "Slow motion: one gate delay at a time", exact: true }).click();
  await page.getByRole("dialog", { name: "Analyze", exact: true }).getByRole("button", { name: "Close", exact: true }).click();
  await toggleInput(page, mode, touch);
  await page.waitForTimeout(350); // More than one automatic propagation interval: paused must really hold.
  expect((await observed(page)).truth).toEqual(expectedTruth(0));
  const next = page.getByRole("button", { name: "Next gate step", exact: true });
  await next.click();
  const value = (v: number) => ({ v, u: 0 });
  await expect.poll(async () => (await observed(page)).truth).toEqual({ ...expectedTruth(0), input: value(1) });
  await next.click();
  await expect.poll(async () => (await observed(page)).truth).toEqual({ ...expectedTruth(1), not: value(1), notLight: value(1) });
  await next.click();
  await expect.poll(async () => (await observed(page)).truth).toEqual(expectedTruth(1));
  await toggleInput(page, mode, touch);
  expect((await observed(page)).truth).toEqual(expectedTruth(1));
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect.poll(async () => (await observed(page)).truth).toEqual(expectedTruth(0));
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await evidence(page, info, `propagation-${suffix}`);
  expect(errors).toEqual([]);
});
