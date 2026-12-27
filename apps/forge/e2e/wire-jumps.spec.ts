import { savedProjects } from "./project-records";
import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { partBounds } from "../src/model/geometry";
import type { Project } from "../src/model/types";
import { buildScene } from "../src/canvas/scene";
import { cameraAction, selectView } from "./editor-controls";
import { chooseSignalMode, expectNoSignalTraffic } from "./signal-modes";

const fixture: Project = {
  id: "wire-jumps", name: "Crossing signals stay separate", main: "main", updatedAt: 1,
  circuits: { main: { id: "main", name: "Main", notes: [], parts: [
    { id: "a", kind: "switch", label: "A", x: 0, y: 7, rot: 0, props: {} },
    { id: "b", kind: "switch", label: "B", x: 10, y: -3, rot: 1, props: {} },
    { id: "east", kind: "probe", label: "A only", x: 23, y: 7, rot: 0, props: { bits: 1 } },
    { id: "copy", kind: "probe", label: "A copy", x: 23, y: 13, rot: 0, props: { bits: 1 } },
    { id: "south", kind: "probe", label: "B only", x: 8, y: 18, rot: 1, props: { bits: 1 } },
  ], wires: [
    { id: "over", from: { part: "a", pin: "o" }, to: { part: "east", pin: "i" } },
    { id: "branch", from: { part: "a", pin: "o" }, to: { part: "copy", pin: "i" }, via: [{ x: 18, y: 8 }, { x: 18, y: 14 }] },
    { id: "under", from: { part: "b", pin: "o" }, to: { part: "south", pin: "i" }, via: [{ x: 11, y: 3 }, { x: 11, y: 16 }, { x: 9, y: 16 }] },
  ] } },
};

interface WirePath { id: string; points: { x: number; y: number; h: number }[] }
interface View3D {
  wires(): WirePath[];
  signals(): { motionReady: boolean; captured: { wire: string; x: number; y: number; h: number; value: number; text: string }[] };
  screenOf(x: number, y: number, height: number): { x: number; y: number };
  pose(): { anim: boolean; dir: number[]; fov: number; ortho: boolean };
}
const view = (page: Page) => page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.pose());
const settle = (page: Page) => expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d?: View3D }).__forge3d?.pose().anim ?? true)).toBe(false);
async function observed(page: Page) {
  return page.evaluate(async () => {
    const source = performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor, engine } = await import(source);
    const state = editor.get();
    const read = (part: string) => engine.value(engine.netAt(part, "i", "in"), 1);
    return { project: state.project as Project, selection: state.selection as string[], past: state.past.length, future: state.future.length, camera: state.camera,
      a: engine.getInput("a"), b: engine.getInput("b"), east: read("east"), copy: read("copy"), south: read("south") };
  });
}
async function tap(page: Page, info: TestInfo, at: { x: number; y: number }) {
  if (info.project.use.hasTouch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
}
async function closePanel(page: Page) {
  const close = page.getByRole("button", { name: "Close panel", exact: true });
  if (await close.isVisible()) await close.click();
}
async function screen(page: Page, mode: string, point: { x: number; y: number; h?: number }) {
  if (mode !== "Schematic") return page.evaluate((at) => (window as unknown as { __forge3d: View3D }).__forge3d.screenOf(at.x, at.y, at.h ?? .12), point);
  const camera = (await observed(page)).camera;
  return page.locator(".canvas.cv-top").evaluate((canvas, at) => {
    const box = canvas.getBoundingClientRect();
    return { x: box.x + (at.x * 10 - at.camera.x) * at.camera.zoom, y: box.y + (at.y * 10 - at.camera.y) * at.camera.zoom };
  }, { ...point, camera });
}
async function switchInput(page: Page, info: TestInfo, mode: string, id: "a" | "b") {
  await closePanel(page);
  const part = fixture.circuits.main!.parts.find((candidate) => candidate.id === id)!;
  const box = partBounds(part, fixture);
  const at = await screen(page, mode, { x: box.x + box.w / 2, y: box.y + box.h / 2 });
  const canvas = (await page.locator(mode === "Schematic" ? ".canvas.cv-top" : ".scene3d-gl canvas").boundingBox())!;
  expect(at.x).toBeGreaterThan(canvas.x);
  expect(at.x).toBeLessThan(canvas.x + canvas.width);
  expect(at.y).toBeGreaterThan(canvas.y);
  expect(at.y).toBeLessThan(canvas.y + canvas.height);
  await tap(page, info, at);
}
async function capture(page: Page, info: TestInfo, name: string) {
  await page.mouse.move(0, 0);
  const path = info.outputPath(`${name}.png`);
  await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-wire-jump-${name}-${info.project.name.replace("chromium-", "")}.png`));
}

test("real jump geometry, bit flow and picking agree across projections without joining signals", async ({ page }, info) => {
  test.setTimeout(180_000);
  const errors: string[] = []; page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("wire-jumps-initialized")) {
      localStorage.clear(); localStorage.setItem("forge:locale", "en");
      sessionStorage.setItem("wire-jumps-initialized", "true");
    }
  });
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "crossing.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  const pause = page.getByRole("button", { name: "Pause", exact: true });
  if (await pause.isVisible()) await pause.click();
  const baseline = await observed(page);
  expect(buildScene(fixture.circuits.main!, fixture).hops.filter((hop) => hop.x === 11 && hop.y === 8).map((hop) => hop.over).sort()).toEqual(["branch", "over"]);
  await chooseSignalMode(page, "All signals", !!info.project.use.hasTouch);

  for (const mode of ["Schematic", "2.5D", "3D"]) {
    await closePanel(page);
    await selectView(page, mode, !!info.project.use.hasTouch);
    if (mode === "Schematic") await page.keyboard.press("Shift+Digit1");
    else { await cameraAction(page, "Fit circuit", !!info.project.use.hasTouch); await settle(page); }
    await switchInput(page, info, mode, "a");
    await expect.poll(async () => { const s = await observed(page); return [s.a, s.b, s.east.v, s.copy.v, s.south.v, s.east.u, s.copy.u, s.south.u]; }).toEqual([1, 0, 1, 1, 0, 0, 0, 0]);
    await switchInput(page, info, mode, "b");
    await expect.poll(async () => { const s = await observed(page); return [s.a, s.b, s.east.v, s.copy.v, s.south.v]; }).toEqual([1, 1, 1, 1, 1]);
    await switchInput(page, info, mode, "a");
    await expect.poll(async () => { const s = await observed(page); return [s.a, s.b, s.east.v, s.copy.v, s.south.v]; }).toEqual([0, 1, 0, 0, 1]);
    await closePanel(page);

    let apex = { x: 11, y: 8 - .45, h: .009 };
    if (mode !== "Schematic") {
      const paths = await page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.wires());
      for (const id of ["over", "branch"]) {
        const path = paths.find((wire) => wire.id === id)!;
        const lifted = path.points.filter((point) => Math.abs(point.y - 8) < .001 && Math.abs(point.x - 11) < .8);
        expect(lifted.length).toBeGreaterThan(2);
        const peak = lifted.reduce((best, point) => point.h > best.h ? point : best);
        expect(peak.h).toBeGreaterThan(.04);
        expect(peak.x).toBeCloseTo(11, 2);
        expect(peak.y).toBe(8);
        apex = peak;
      }
    }
    await tap(page, info, await screen(page, mode, apex));
    await expect.poll(async () => (await observed(page)).selection[0]).toMatch(/^(over|branch)$/);
    const crossing = page.locator("[data-wire-crossings]:visible");
    await expect(crossing).toContainText("separate");
    const beforeFollow = await observed(page);
    await crossing.locator("summary").click();
    await crossing.locator("button[data-crossing-role='over'][data-crossing-wire='under']").click();
    await expect.poll(async () => (await observed(page)).selection).toEqual(["under"]);
    expect((await observed(page)).camera).toEqual(beforeFollow.camera);
    const after = await observed(page);
    expect(after.project.circuits).toEqual(baseline.project.circuits);
    expect(after.past).toBe(baseline.past);
    expect(after.future).toBe(baseline.future);
    await closePanel(page);
    await capture(page, info, mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d");
    await switchInput(page, info, mode, "b");
    expect((await observed(page)).b).toBe(0);
  }

  // Orbit changes the projection; the elevated visible conductor remains a real pick target.
  await closePanel(page);
  const canvas = (await page.locator(".scene3d-gl canvas").boundingBox())!;
  const beforeOrbit = await view(page);
  await page.mouse.move(canvas.x + canvas.width * .7, canvas.y + canvas.height * .3);
  await page.keyboard.down("Alt"); await page.mouse.down();
  await page.mouse.move(canvas.x + canvas.width * .7 - 90, canvas.y + canvas.height * .3 + 35, { steps: 12 });
  await page.mouse.up(); await page.keyboard.up("Alt");
  await expect.poll(async () => Math.hypot(...(await view(page)).dir.map((value, index) => value - beforeOrbit.dir[index]!))).toBeGreaterThan(.03);
  const path = await page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.wires().find((wire) => wire.id === "over")!);
  const peak = path.points.filter((point) => Math.abs(point.x - 11) < .8 && Math.abs(point.y - 8) < .001).reduce((best, point) => point.h > best.h ? point : best);
  await tap(page, info, await screen(page, "3D", peak));
  await expect.poll(async () => (await observed(page)).selection[0]).toMatch(/^(over|branch)$/);
  const beforeDelete = await observed(page);
  await page.locator(".cs-pro-properties-panel[data-contextual-inspector='true']").getByRole("button", { name: "Delete", exact: true }).click();
  await expect.poll(async () => (await observed(page)).project.circuits.main!.wires.length).toBe(2);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect.poll(async () => (await observed(page)).project.circuits).toEqual(beforeDelete.project.circuits);
  await expect.poll(async () => (await observed(page)).past).toBe(baseline.past);
  await expect.poll(async () => (await savedProjects(page)).find(p => p.id === baseline.project.id)?.circuits).toEqual(baseline.project.circuits);
  await page.reload();
  await page.getByRole("button", { name: `Resume ${fixture.name}`, exact: true }).click();
  await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue(fixture.name);
  expect((await observed(page)).project.circuits).toEqual(baseline.project.circuits);
  await selectView(page, "3D", !!info.project.use.hasTouch); await settle(page);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.wires().find((wire) => wire.id === "over")!.points.some((point) => point.h > .04))).toBe(true);
  expect(errors).toEqual([]);
});

test("observed zeros and ones ride the actual raised conductor", async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "crossing.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await chooseSignalMode(page, "All signals", !!info.project.use.hasTouch);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const mode of ["2.5D", "3D"]) {
    await closePanel(page);
    await selectView(page, mode, !!info.project.use.hasTouch);
    await cameraAction(page, "Fit circuit", !!info.project.use.hasTouch); await settle(page);
    const pose = await view(page);
    expect(pose.ortho).toBe(mode === "2.5D");
    if (mode === "3D") expect(pose.fov).toBe(32);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: View3D }).__forge3d.signals().motionReady)).toBe(true);
    await switchInput(page, info, mode, "a");
    await expect.poll(async () => (await observed(page)).a).toBe(1);
    await closePanel(page);
    const captured = await page.evaluate(async () => {
      const found: ReturnType<View3D["signals"]>["captured"] = [];
      for (let frame = 0; frame < 190; frame++) {
        await new Promise(requestAnimationFrame);
        const captured = (window as unknown as { __forge3d: View3D }).__forge3d.signals().captured;
        found.push(...captured);
      }
      return found;
    });
    const samples = captured.filter((sample) => (sample.wire === "over" || sample.wire === "branch") && Math.abs(sample.x - 11) < .8 && Math.abs(sample.y - 8) < .001);
    await info.attach(`motion-${mode}`, { body: JSON.stringify({ captured, state: await observed(page) }), contentType: "application/json" });
    expect(samples.some((sample) => sample.value === 1 && sample.text === "1" && sample.h > .085), `${mode}: ${samples.length} crossing samples out of ${captured.length}`).toBe(true);
    // A captured 0 can still be in flight when the input changes to 1. Both observations
    // must follow the raised wire, and each glyph must retain its captured value.
    expect(samples.every((sample) => sample.h >= .045 - 1e-6 && (sample.value === 0 || sample.value === 1) && sample.text === String(sample.value))).toBe(true);
    const state = await observed(page);
    expect(state.east).toEqual({ v: 1, u: 0 });
    expect(state.south).toEqual({ v: 0, u: 0 });
    await switchInput(page, info, mode, "a");
    expect((await observed(page)).a).toBe(0);
    const zeroCrossed = await page.evaluate(async () => {
      for (let frame = 0; frame < 190; frame++) {
        await new Promise(requestAnimationFrame);
        if ((window as unknown as { __forge3d: View3D }).__forge3d.signals().captured.some((sample) =>
          (sample.wire === "over" || sample.wire === "branch") && sample.value === 0 && sample.text === "0" && Math.abs(sample.x - 11) < .8 && Math.abs(sample.y - 8) < .001 && sample.h > .085)) return true;
      }
      return false;
    });
    expect(zeroCrossed).toBe(true);
    await capture(page, info, `flow-${mode === "2.5D" ? "iso" : "3d"}`);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expectNoSignalTraffic(page, "3D");
});
