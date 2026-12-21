import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { partBounds } from "../src/model/geometry";
import type { Project } from "../src/model/types";
import { cameraAction, selectView } from "./editor-controls";
import { chooseSignalMode } from "./signal-modes";

type Mode = "Schematic" | "2.5D" | "3D";
type Point = { x: number; y: number };
interface Spatial {
  pose(): { anim: boolean };
  screenOf(x: number, y: number, height?: number): Point;
  signals(): { carriers: unknown[]; captured: unknown[] };
  junctions(): { id: string; inputs: string[]; output: string; visible: boolean }[];
  ioHardware(): { id: string; state: "low" | "high" | "unknown"; at: Point }[];
}
async function activate(control: Locator, touch: boolean) { if (touch) await control.tap(); else await control.click(); }
async function observed(page: Page) {
  return page.evaluate(async () => {
    const source = performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor } = await import(source);
    const state = editor.get();
    return { project: state.project as Project, selection: state.selection as string[], past: state.past.length as number };
  });
}
async function closeInspector(page: Page, touch: boolean) {
  const close = page.locator('.cs-pro-workspace-panels[data-open="true"]').getByRole("button", { name: "Close panel", exact: true });
  if (await close.isVisible()) await activate(close, touch);
}
async function clearSelection(page: Page, mode: Mode, touch: boolean) {
  await closeInspector(page, touch);
  const box = (await page.locator(mode === "Schematic" ? ".canvas" : ".scene3d-gl canvas").boundingBox())!;
  const at = { x: box.x + 16, y: box.y + 16 };
  if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
  await closeInspector(page, touch);
  await expect.poll(async () => (await observed(page)).selection).toEqual([]);
}
async function fit(page: Page, mode: Mode, touch: boolean) {
  if (mode === "Schematic") await activate(page.getByRole("button", { name: "Zoom to fit", exact: true }), touch);
  else {
    await cameraAction(page, "Fit circuit", touch);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: Spatial }).__forge3d.pose().anim)).toBe(false);
  }
}
async function settle(page: Page, mode: Mode) {
  if (mode !== "Schematic") await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: Spatial }).__forge3d.pose().anim)).toBe(false);
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
}
async function zoomIn(page: Page, mode: Mode, touch: boolean) {
  if (mode === "Schematic") await activate(page.getByRole("button", { name: "Zoom in", exact: true }), touch);
  else await cameraAction(page, "Zoom in", touch);
  await settle(page, mode);
}
async function extras(page: Page, mode: Mode) {
  const two = mode === "Schematic";
  const ports = await page.locator(two ? "[data-signal-pin]:visible" : ".cs-signal3d-port:visible").count();
  const equations = await page.locator(two ? "[data-signal-equation]:visible" : ".cs-signal3d-equation:visible").count();
  if (two) return { ports, equations, faces: await page.locator("[data-gate-junction]:visible").count(), carriers: await page.locator('[data-signal-carrier][display="inline"]').count(), captured: await page.locator('[data-signal-packet][display="inline"]').count() };
  return page.evaluate(({ ports, equations }) => {
    const view = (window as unknown as { __forge3d: Spatial }).__forge3d;
    return { ports, equations, faces: view.junctions().filter((face) => face.visible).length, carriers: view.signals().carriers.length, captured: view.signals().captured.length };
  }, { ports, equations });
}
async function bodyValues(page: Page, mode: Mode, ids: string[]) {
  return page.evaluate(({ mode, ids }) => ids.map((id) => {
    if (mode !== "Schematic") {
      const hardware = (window as unknown as { __forge3d: Spatial }).__forge3d.ioHardware().find((item) => item.id === id)!;
      return hardware.state === "high" ? "1" : hardware.state === "low" ? "0" : "X";
    }
    const body = document.querySelector(`[data-part="${id}"]`)!;
    const light = body.querySelector("[data-light-state]");
    return light ? light.textContent?.trim() : body.querySelector(".switch-text")?.textContent?.trim();
  }), { mode, ids });
}
async function evidence(page: Page, info: TestInfo, name: string) {
  await page.mouse.move(0, 0);
  const path = info.outputPath(`${name}.png`); await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images"); await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-calm-signals-${name}-${info.project.name.replace("chromium-", "")}.png`));
}

for (const mode of ["Schematic", "2.5D", "3D"] as const) test(`${mode}: a calm half adder reveals one gate only when inspected`, async ({ page }, info) => {
  test.setTimeout(120_000); page.setDefaultTimeout(15_000);
  const touch = !!info.project.use.hasTouch, errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/#/");
  await activate(page.getByRole("button", { name: "Open Half adder", exact: true }), touch);
  await selectView(page, mode, touch);
  await chooseSignalMode(page, "On selection", touch);
  await fit(page, mode, touch);
  await clearSelection(page, mode, touch);
  const original = await observed(page), circuit = original.project.circuits[original.project.main]!;
  const gate = circuit.parts.find((part) => part.kind === "xor")!;
  const source = circuit.parts.find((part) => part.label === "A")!;
  const sum = circuit.parts.find((part) => part.label === "Sum")!;
  const devices = circuit.parts.filter((part) => part.kind === "switch" || part.kind === "led").map((part) => part.id);
  const calm = { ports: 0, equations: 0, faces: 0, carriers: 0, captured: 0 };
  await expect.poll(() => extras(page, mode)).toEqual(calm);
  await expect.poll(() => bodyValues(page, mode, devices)).toEqual(["0", "0", "0", "0"]);
  const suffix = mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d";
  await evidence(page, info, `overview-${suffix}`);

  const bounds = partBounds(gate, original.project);
  const at = mode === "Schematic" ? await page.locator(`.canvas [data-part="${gate.id}"] .cv-lift > g`).evaluate((element) => {
    const point = new DOMPoint(25, 20).matrixTransform((element as SVGGElement).getScreenCTM()!); return { x: point.x, y: point.y };
  }) : await page.evaluate(({ x, y }) => (window as unknown as { __forge3d: Spatial }).__forge3d.screenOf(x, y, .2), { x: bounds.x + bounds.w / 2, y: bounds.y + bounds.h / 2 });
  if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
  await expect.poll(async () => (await observed(page)).selection).toEqual([gate.id]);
  await closeInspector(page, touch);
  await settle(page, mode);
  for (let attempt = 0; attempt < 6 && (await extras(page, mode)).faces === 0; attempt++) {
    await zoomIn(page, mode, touch);
  }
  await expect.poll(async () => (await extras(page, mode)).faces).toBe(1);
  if (mode === "Schematic") {
    const face = page.locator(`[data-gate-junction="${gate.id}"]`);
    await expect(face).toBeVisible();
    await expect(face.locator(".cs-junction-value")).toHaveText(["0", "0", "0"]);
    await expect(page.locator(`[data-signal-pin^="${gate.id}:"]:visible`)).toHaveCount(0);
    await expect(page.locator(`[data-signal-equation="${gate.id}"]:visible`)).toHaveCount(0);
  } else {
    await expect.poll(() => page.evaluate((id) => (window as unknown as { __forge3d: Spatial }).__forge3d.junctions().filter((face) => face.visible && face.id === id).map(({ inputs, output }) => ({ inputs, output })), gate.id)).toEqual([{ inputs: ["0", "0"], output: "0" }]);
    await expect(page.locator(`.cs-signal3d-port[data-signal-part="${gate.id}"]:visible`)).toHaveCount(0);
    await expect(page.locator(`.cs-signal3d-equation[data-signal-part="${gate.id}"]:visible`)).toHaveCount(0);
  }
  await evidence(page, info, `focused-${suffix}`);
  await clearSelection(page, mode, touch);
  await expect.poll(() => extras(page, mode)).toEqual(calm);
  await fit(page, mode, touch);
  await chooseSignalMode(page, "All signals", touch);
  await settle(page, mode);
  for (let attempt = 0; attempt < 6 && (await extras(page, mode)).faces < 2; attempt++) {
    await zoomIn(page, mode, touch);
  }
  await expect.poll(async () => (await extras(page, mode)).carriers).toBeGreaterThan(0);
  await expect.poll(async () => (await extras(page, mode)).faces).toBe(2);
  await evidence(page, info, `all-${suffix}`);
  await chooseSignalMode(page, "Hidden", touch);
  await expect.poll(() => extras(page, mode)).toEqual(calm);
  await fit(page, mode, touch);
  const power = mode === "Schematic" ? await page.locator(`.canvas [data-part="${source.id}"] .cv-lift > g`).evaluate((element) => {
    const point = new DOMPoint(20, 10).matrixTransform((element as SVGGElement).getScreenCTM()!); return { x: point.x, y: point.y };
  }) : await page.evaluate((id) => (window as unknown as { __forge3d: Spatial }).__forge3d.ioHardware().find((item) => item.id === id)!.at, source.id);
  expect(await page.evaluate(({ mode, power }) => {
    const canvas = document.querySelector(mode === "Schematic" ? ".canvas" : ".scene3d-gl canvas");
    const target = document.elementFromPoint(power.x, power.y);
    return !!canvas && !!target && canvas.contains(target);
  }, { mode, power }), "the real source remains reachable without an overlay").toBe(true);
  if (touch) await page.touchscreen.tap(power.x, power.y); else await page.mouse.click(power.x, power.y);
  await expect.poll(() => bodyValues(page, mode, [source.id, sum.id])).toEqual(["1", "1"]);
  await expect.poll(() => extras(page, mode)).toEqual(calm);
  const final = await observed(page);
  expect(final.project).toEqual(original.project); expect(final.past).toBe(original.past);
  expect(errors).toEqual([]);
});
