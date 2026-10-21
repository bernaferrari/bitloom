import { openLegacyFlatGpu } from "./fixtures/legacy-flat-gpu";
import { openCamera, cameraAction, openCircuitNavigator, selectView } from "./editor-controls";
import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { partBounds } from "../src/model/geometry";
import type { Project } from "../src/model/types";
import { chooseSignalMode, expectNoSignalTraffic, signalTraffic, type SignalMode, type SignalTraffic } from "./signal-modes";

test.use({ actionTimeout: 20_000 });

interface View3D {
  screenOf(x: number, y: number, height?: number): { x: number; y: number };
  pose(): { anim: boolean; t: number[]; dir: number[]; vh: number };
  signals(): { words: unknown[]; enabled: boolean };
}
async function observe(page: Page) {
  return page.evaluate(async () => {
    const browser = window as Window & { signalDetailModule?: string };
    const source = browser.signalDetailModule ??= performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor, engine } = await import(source);
    const state = editor.get(), project = state.project as Project;
    const shader = project.circuits[state.active]!.parts.find((part) => part.label === "shader")!;
    return { project, past: state.past.length, future: state.future.length, selection: state.selection as string[], camera: state.camera,
      shader: { id: shader.id, ...engine.value(engine.netAt(shader.id, "o", "out"), 4) },
      runtime: { ticks: engine.ticks, version: engine.version, v: [...engine.v], u: [...engine.u], history: engine.history,
        states: engine.nodes.map((node: { key: string; state: Record<string, unknown> }) => ({ key: node.key, state: node.state })) } };
  });
}
const settle3D = (page: Page) => expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose().anim)).toBe(false);
const pose = (page: Page) => page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose());
const trigger = (page: Page) => page.locator(".cs-signal-toggle");
const count = (page: Page, mode: string) => page.locator(mode === "Schematic" ? "[data-signal-pin]" : ".cs-signal3d-port:visible").count();
async function activate(page: Page, touch: boolean, control: ReturnType<Page["getByRole"]>) {
  if (touch) await control.tap(); else await control.click();
}
const choose = (page: Page, touch: boolean, mode: SignalMode) => chooseSignalMode(page, mode, touch);
async function evidence(page: Page, info: TestInfo, name: string) {
  await page.mouse.move(0, 0);
  const path = info.outputPath(`${name}.png`);
  await page.screenshot({ path }); await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
}

test("GPU signal detail keeps overview readable, reveals exact context and offers full observation", async ({ page }, info) => {
  test.setTimeout(240_000);
  const touch = !!info.project.use.hasTouch, errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  await openLegacyFlatGpu(page);
  await expect(trigger(page)).toHaveAttribute("aria-label", "Signals · On selection");
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  for (const mode of ["Schematic", "2.5D", "3D"]) {
    await selectView(page, mode, touch);
    await choose(page, touch, "On selection");
    if (mode === "Schematic") await page.keyboard.press("Shift+Digit1");
    else {
      const fit = page.getByRole("group", { name: "Camera", exact: true }).getByRole("button", { name: "Fit circuit", exact: true });
      await expect(fit).toBeEnabled({ timeout: 30_000 }); await fit.click(); await settle3D(page);
    }
    const canvas = page.locator(mode === "Schematic" ? ".canvas.cv-top" : ".scene3d-gl canvas");
    const box = (await canvas.boundingBox())!;
    await page.mouse.click(box.x + 12, box.y + 12);
    await expect.poll(async () => (await observe(page)).selection).toHaveLength(0);
    await expect.poll(() => count(page, mode)).toBe(0);
    await expectNoSignalTraffic(page, mode);
    await expect(page.locator(".cs-signal-focus-hint:visible, .cs-signal3d-context-hint:visible")).toHaveCount(0);
    const original = await observe(page), camera = mode === "Schematic" ? null : await pose(page);
    const key = mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d";
    await evidence(page, info, `signal-detail-${key}-contextual`);
    await choose(page, touch, "All signals");
    await expect.poll(() => count(page, mode)).toBeGreaterThan(6);
    await evidence(page, info, `signal-detail-${key}-all`);
    const all = await observe(page);
    expect(all.runtime).toEqual(original.runtime); expect(all.project).toEqual(original.project);
    expect(all.past).toBe(original.past); expect(all.future).toBe(original.future); expect(all.camera).toEqual(original.camera);
    if (camera) {
      const after = await pose(page);
      expect(after.vh).toBeCloseTo(camera.vh, 8);
      after.t.forEach((value, index) => expect(value).toBeCloseTo(camera.t[index]!, 8));
      after.dir.forEach((value, index) => expect(value).toBeCloseTo(camera.dir[index]!, 8));
    }
    await choose(page, touch, "On selection");
    const shader = original.project.circuits[original.project.main]!.parts.find((part) => part.id === original.shader.id)!;
    const bounds = partBounds(shader, original.project);
    const center = mode === "Schematic" ? await page.locator(`.canvas [data-part="${shader.id}"] .cv-lift`).boundingBox() : null;
    const at = center ? { x: center.x + center.width / 2, y: center.y + center.height / 2 }
      : await page.evaluate(({ x, y }) => (window as unknown as { __forge3d: View3D }).__forge3d.screenOf(x, y, .12), { x: bounds.x + bounds.w / 2, y: bounds.y + bounds.h / 2 });
    if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
    await expect.poll(async () => (await observe(page)).selection).toContain(shader.id);
    const binary = Array.from({ length: 4 }, (_, index) => original.shader.u >>> (3 - index) & 1 ? "X" : String(original.shader.v >>> (3 - index) & 1)).join("");
    if (mode === "Schematic") await expect(page.locator(`[data-signal-pin="${shader.id}:o"]`)).toHaveAttribute("data-signal-value", binary);
    else await expect(page.locator(`[data-signal-port="${shader.id}:out:o"]:visible`)).toHaveText(`Y ${binary}`);
    await evidence(page, info, `signal-detail-${key}-selected`);
    expect((await observe(page)).runtime).toEqual(original.runtime);
    // A running On selection overview stays still; selecting a part reveals only its signal traffic.
    await page.mouse.click(box.x + 12, box.y + 12);
    await expect.poll(async () => (await observe(page)).selection).toHaveLength(0);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.getByRole("button", { name: "Run", exact: true }).click();
    await expect.poll(async () => (await observe(page)).runtime.ticks, { timeout: 20_000 }).toBeGreaterThan(original.runtime.ticks);
    // Physical3D words retain the existing18px tile floor. The fitted GPU is below
    // that readable scale; keep the guard and inspect transport after a real zoom.
    if (mode !== "Schematic") {
      for (let step = 0; step < 8; step++) {
        // Portrait Fit starts farther away than desktop Fit. Use actual projected
        // center tile size with room for perspective depth, rather than a click count.
        if (box.height * .075 / (await pose(page)).vh >= 24) break;
        await cameraAction(page, "Zoom in");
        await settle3D(page);
      }
      expect(box.height * .075 / (await pose(page)).vh).toBeGreaterThanOrEqual(24);
    }
    await expectNoSignalTraffic(page, mode);
    // Following a real stage exposes its own routes, without animating every
    // neighbour's unrelated branches. The live machine never paused for detail.
    await openCircuitNavigator(page, touch);
    const navigator = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
    await navigator.getByRole("combobox", { name: "Component", exact: true }).selectOption(shader.id);
    await activate(page, touch, navigator.getByRole("button", { name: "Back to circuit", exact: true }));
    await page.getByRole("button", { name: "Close panel", exact: true }).click();
    if (mode === "Schematic") {
      // Fit shows the whole dense saved machine. Magnify the inspected four-bit paths
      // so static endpoint values leave enough room for a complete traveling word.
      for (let step = 0; step < 8 && (await observe(page)).camera.zoom < 2.5; step++)
        await page.getByRole("button", { name: "Zoom in", exact: true }).click();
      expect((await observe(page)).camera.zoom).toBeGreaterThanOrEqual(2.5);
    } else {
      await cameraAction(page, "Fit selection"); await settle3D(page);
      if (touch && mode === "3D") {
        // Portrait Fit selection prioritizes the gate and its readable ports. Back up two
        // deliberate camera steps to expose enough attached cable for a complete four-bit word.
        for (let step = 0; step < 2; step++) { await cameraAction(page, "Zoom out", touch); await settle3D(page); }
      }
    }
    let visibleTraffic: SignalTraffic = { words: 0, captured: [], carriers: [] };
    // Sample glyphs and their provenance in the same frame: a packet can leave the viewport
    // between separate evaluate calls while the machine continues running.
    await expect.poll(async () => {
      visibleTraffic = await signalTraffic(page, mode);
      return visibleTraffic.words > 0 && visibleTraffic.captured.length + visibleTraffic.carriers.length > 0;
    }, { timeout: 20_000 }).toBe(true);
    const attached = new Set(original.project.circuits[original.project.main]!.wires.filter((wire) => wire.from.part === shader.id || wire.to.part === shader.id).map((wire) => wire.id));
    expect(visibleTraffic.captured.every((item) => attached.has(item.wire))).toBe(true);
    expect(visibleTraffic.carriers.every((item) => item.part ? item.part === shader.id : attached.has(item.wire!))).toBe(true);
    // Each attached wire retains its existing three change packets and four observed carrier slots.
    expect(visibleTraffic.captured.length).toBeLessThanOrEqual(Math.min(48, attached.size * 3));
    expect(visibleTraffic.carriers.length).toBeLessThanOrEqual(Math.min(48, attached.size * 4));
    await evidence(page, info, `signal-detail-${key}-live`);
    await page.getByRole("button", { name: "Pause", exact: true }).click();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expectNoSignalTraffic(page, mode);
    const after = await observe(page);
    expect(after.project).toEqual(original.project); expect(after.past).toBe(original.past); expect(after.future).toBe(original.future);
  }
  // Reopen the real Inspector before checking that the compact disclosure stays above it.
  await openCircuitNavigator(page, touch);
  const navigator = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  await navigator.getByRole("combobox", { name: "Component", exact: true }).selectOption((await observe(page)).shader.id);
  await activate(page, touch, navigator.getByRole("button", { name: "Back to circuit", exact: true }));
  await expect(page.locator(".cs-inspector-stack")).toBeVisible();
  await page.setViewportSize({ width: 320, height: 740 });
  const panels = page.getByRole("button", { name: "Show panels", exact: true });
  if (await panels.isVisible()) await panels.click();
  await trigger(page).click();
  const dialog = page.getByRole("dialog", { name: "Signal detail", exact: true });
  await expect(dialog).toBeVisible();
  const rect = (await dialog.boundingBox())!;
  expect(rect.x).toBeGreaterThanOrEqual(8); expect(rect.x + rect.width).toBeLessThanOrEqual(312);
  expect(await dialog.getByRole("radio", { name: "All signals", exact: true }).evaluate((input) => {
    const label = input.closest("label")!, r = label.getBoundingClientRect();
    return label.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  })).toBe(true);
  await evidence(page, info, "signal-detail-320-overlay");
  await page.keyboard.press("Escape"); await expect(trigger(page)).toBeFocused();
  expect(errors).toEqual([]);
});

test("a legacy explicit off preference remains Hidden until the user chooses detail", async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); localStorage.setItem("forge:signal-view", "off"); });
  await page.goto("/");
  await page.getByRole("button", { name: "Open GPU: XOR shader", exact: true }).click();
  await expect(trigger(page)).toHaveAttribute("aria-label", "Signals Off · Hidden");
  await expect(page.locator('[data-signal-flow="2d"]')).toHaveCount(0);
  await choose(page, false, "On selection");
  await expect(page.locator('[data-signal-flow="2d"]')).toHaveCount(1);
});

test("compact Workshop closes Factory before opening signal detail", async ({ page }, info) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  const workshop: Project = { id: "signal-workshop", name: "Signal Workshop", main: "main", updatedAt: 1, workshop: true,
    circuits: { main: { id: "main", name: "Main", notes: [], parts: [], wires: [] } } };
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "workshop.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(workshop)) });
  await page.setViewportSize({ width: 800, height: 900 });
  const factory = page.getByRole("button", { name: "Factory", exact: true });
  await activate(page, !!info.project.use.hasTouch, factory); await expect(factory).toHaveAttribute("aria-expanded", "true");
  await activate(page, !!info.project.use.hasTouch, trigger(page));
  await expect(factory).toHaveAttribute("aria-expanded", "false");
  const dialog = page.getByRole("dialog", { name: "Signal detail", exact: true });
  await expect(dialog).toBeVisible();
  expect(await dialog.getByRole("radio", { name: "All signals", exact: true }).evaluate((input) => {
    const label = input.closest("label")!, r = label.getBoundingClientRect();
    return label.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  })).toBe(true);
  await evidence(page, info, "signal-detail-workshop-popover");
});

test("All keeps a far-end gate visible after deselection in a paused large circuit", async ({ page }, info) => {
  test.setTimeout(90_000);
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  const project: Project = { id: "signal-far-end", name: "Far-end observation", main: "main", updatedAt: 1,
    circuits: { main: { id: "main", name: "Main", wires: [], notes: [], parts: Array.from({ length: 100 }, (_, index) => ({ id: `gate${index}`, kind: "not", x: index * 10, y: 0, rot: 0, props: {}, label: index === 99 ? "shader" : `Gate ${index}` })) } } };
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "far-end.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
  await openCircuitNavigator(page);
  const navigator = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  await navigator.getByRole("combobox", { name: "Component", exact: true }).selectOption("gate99");
  await navigator.getByRole("button", { name: "Back to circuit", exact: true }).click();
  await selectView(page, "3D");
  await openCamera(page);
  const focus = page.getByRole("group", { name: "Camera", exact: true }).getByRole("button", { name: "Fit selection", exact: true });
  await expect(focus).toBeEnabled({ timeout: 30_000 }); await focus.click(); await settle3D(page);
  await choose(page, !!info.project.use.hasTouch, "All signals");
  const port = page.locator('[data-signal-port="gate99:out:o"]:visible');
  await expect(port).toBeVisible();
  const before = await observe(page), camera = await pose(page);
  const box = (await page.locator(".scene3d-gl canvas").boundingBox())!;
  if (info.project.use.hasTouch) await page.touchscreen.tap(box.x + 12, box.y + 12); else await page.mouse.click(box.x + 12, box.y + 12);
  await expect.poll(async () => (await observe(page)).selection).toHaveLength(0);
  await expect(port).toBeVisible(); await expect(port).toHaveText("X");
  expect((await observe(page)).runtime).toEqual(before.runtime);
  expect((await observe(page)).project).toEqual(before.project);
  expect((await pose(page)).vh).toBeCloseTo(camera.vh, 8);
  await evidence(page, info, "signal-detail-far-end-all");
});
