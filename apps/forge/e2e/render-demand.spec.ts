import { expect, test, type Page } from "@playwright/test";
import { cameraAction, selectView } from "./editor-controls";
import type { Project } from "../src/model/types";
import { partGeom } from "../src/model/library";

const fixture: Project = { id: "render-demand", name: "A calm working machine", main: "main", updatedAt: 1,
  circuits: { main: { id: "main", name: "Main", notes: [], parts: [
    { id: "source", kind: "switch", x: 0, y: 0, rot: 0, props: {} },
    { id: "lamp", kind: "led", x: 18, y: 4, rot: 0, props: {} },
    { id: "other", kind: "switch", x: 0, y: 10, rot: 0, props: {} },
  ], wires: [{ id: "wire", from: { part: "source", pin: "o" }, to: { part: "lamp", pin: "i" } }] } } };

async function drawCount(page: Page) {
  return page.evaluate(() => (window as unknown as { __forge3dAll: { interactive: boolean; renderer: { domElement: HTMLCanvasElement; info: { render: { frame: number } } } }[] }).__forge3dAll.findLast((view) => view.interactive && view.renderer.domElement.isConnected)!.renderer.info.render.frame);
}

for (const mode of ["2.5D", "3D"]) test(`${mode} reduced-motion scenes stop drawing when settled and wake for edits and camera changes`, async ({ page }, info) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "calm.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  const hide = page.getByRole("button", { name: "Hide panels", exact: true });
  if (await hide.isVisible()) await hide.click();
  await selectView(page, mode);
  await expect(page.getByRole("group", { name: "Camera", exact: true })).toBeVisible();
  await cameraAction(page, "Fit circuit");
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean }; state(): { anims: unknown[] } } }).__forge3d.pose().anim)).toBe(false);
  await page.mouse.move(0, 0);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { state(): { anims: unknown[] } } }).__forge3d.state().anims.length)).toBe(0);
  const idle = await page.evaluate(async () => {
    const view = (window as unknown as { __forge3dAll: { interactive: boolean; graphics: unknown; perf: unknown; renderer: { domElement: HTMLCanvasElement; info: { render: { frame: number; calls: number } } } }[] }).__forge3dAll.findLast((view) => view.interactive && view.renderer.domElement.isConnected)!;
    // A measured settled interval, rather than an arbitrary delay to make an interaction pass.
    const before = view.renderer.info.render.frame, started = performance.now();
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { before, after: view.renderer.info.render.frame, elapsed: performance.now() - started, graphics: view.graphics, calls: view.renderer.info.render.calls };
  });
  console.info(`${mode} idle draw measurement: ${JSON.stringify(idle)}`);
  await info.attach("idle-draws", { body: JSON.stringify(idle, null, 2), contentType: "application/json" });
  expect(idle.after - idle.before).toBeLessThanOrEqual(1);

  // Keyboard selection can invalidate the scene before a pointer has ever entered it.
  // The consumed null-pointer update must not keep the redraw loop awake indefinitely.
  await page.keyboard.press("ControlOrMeta+a");
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { editor: { get(): { selection: string[] } } } }).__forge3d.editor.get().selection)).toContain("source");
  const keyboard = await page.evaluate(async () => {
    const view = (window as unknown as { __forge3dAll: { interactive: boolean; renderer: { domElement: HTMLCanvasElement; info: { render: { frame: number } } } }[] }).__forge3dAll.findLast((view) => view.interactive && view.renderer.domElement.isConnected)!;
    const before = view.renderer.info.render.frame, started = performance.now();
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { before, after: view.renderer.info.render.frame, elapsed: performance.now() - started };
  });
  console.info(`${mode} keyboard selection outside canvas measurement: ${JSON.stringify(keyboard)}`);
  expect(keyboard.after - keyboard.before).toBeLessThanOrEqual(1);
  await page.keyboard.press("Escape");
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { editor: { get(): { selection: string[] } } } }).__forge3d.editor.get().selection)).toEqual([]);

  const ports = await page.evaluate(() => {
    const view = (window as unknown as { __forge3d: { pins(): { part: string; pin: string; x: number; y: number }[]; screenOf(x: number, y: number, height: number): { x: number; y: number } } }).__forge3d;
    const point = (part: string) => { const pin = view.pins().find((pin) => pin.part === part && pin.pin === "o")!; return view.screenOf(pin.x, pin.y, .03); };
    return { from: point("source"), invalid: point("other") };
  });
  await page.mouse.move(ports.from.x, ports.from.y); await page.mouse.down();
  await page.mouse.move(ports.invalid.x, ports.invalid.y, { steps: 10 });
  await expect(page.getByRole("status", { name: "Wire connection", exact: true })).toHaveAttribute("data-wire-status", "same-direction");
  const heldBefore = await drawCount(page);
  const held = await page.evaluate(async () => {
    const view = (window as unknown as { __forge3dAll: { interactive: boolean; renderer: { domElement: HTMLCanvasElement; info: { render: { frame: number } } } }[] }).__forge3dAll.findLast((view) => view.interactive && view.renderer.domElement.isConnected)!;
    const before = view.renderer.info.render.frame, started = performance.now();
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { before, after: view.renderer.info.render.frame, elapsed: performance.now() - started };
  });
  console.info(`${mode} held invalid draft measurement: ${JSON.stringify(held)}`);
  await info.attach("held-draft-draws", { body: JSON.stringify(held, null, 2), contentType: "application/json" });
  expect(held.after - held.before).toBeLessThanOrEqual(1);
  await page.keyboard.press("Escape"); await page.mouse.up();
  await expect(page.getByRole("status", { name: "Wire connection", exact: true })).toHaveCount(0);
  await expect.poll(() => drawCount(page)).toBeGreaterThan(heldBefore);

  const source = fixture.circuits.main!.parts[0]!, geometry = partGeom(source, fixture);
  const at = await page.evaluate(({ x, y }) => (window as unknown as { __forge3d: { screenOf(x: number, y: number, height: number): { x: number; y: number } } }).__forge3d.screenOf(x, y, .1005), { x: geometry.w / 2, y: geometry.h / 2 });
  if (info.project.use.hasTouch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
  await expect.poll(() => drawCount(page)).toBeGreaterThan(held.after);
  await expect.poll(() => page.evaluate(async () => {
    const source = performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { engine } = await import(source);
    return engine.value(engine.netAt("lamp", "i", "in"), 1);
  })).toEqual({ v: 1, u: 0 });
  const beforeCamera = await drawCount(page);
  await cameraAction(page, "Zoom in");
  await expect.poll(() => drawCount(page)).toBeGreaterThan(beforeCamera);
  const beforeResize = await drawCount(page);
  const viewport = page.viewportSize()!;
  await page.setViewportSize({ width: viewport.width - 40, height: viewport.height });
  await expect.poll(() => drawCount(page)).toBeGreaterThan(beforeResize);
});
