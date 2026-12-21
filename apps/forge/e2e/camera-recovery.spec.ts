import { openLegacyFlatGpu } from "./fixtures/legacy-flat-gpu";
import { cameraAction, openCamera, selectView } from "./editor-controls";
import AxeBuilder from "@axe-core/playwright";
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import type { Project } from "../src/model/types";
import { partBounds, placedPins } from "../src/model/geometry";

interface Pose { t: number[]; dir: number[]; vh: number; fov: number; anim: boolean; ortho: boolean }
interface CameraProofView {
  pose(): Pose;
  screenOf(x: number, y: number, height?: number): { x: number; y: number };
  editor: { get(): { project: Project; past: unknown[]; future: unknown[]; camera: unknown; selection: string[] } };
}
const pose = (page: Page) => page.evaluate(() => (window as unknown as { __forge3d: CameraProofView }).__forge3d.pose());
const settled = (page: Page) => expect.poll(async () => (await pose(page)).anim).toBe(false);
const point = (page: Page, x: number, y: number) => page.evaluate(({ x, y }) => (window as unknown as { __forge3d: CameraProofView }).__forge3d.screenOf(x, y, .12), { x, y });
const difference = (a: number[], b: number[]) => Math.hypot(...a.map((n, i) => n - b[i]!));
const overlaps = (a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }) =>
  a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;

test("camera dock recovers the circuit and selection after native orbit, pan and zoom without editing", async ({ page, context }, info) => {
  test.setTimeout(150_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const fixture: Project = {
    id: "camera-proof", name: "Camera recovery", main: "main", updatedAt: 1,
    circuits: { main: { id: "main", name: "Camera recovery", notes: [],
      parts: [
        { id: "source", kind: "switch", x: 0, y: 0, rot: 0, props: {}, label: "A" },
        { id: "gate", kind: "nand", x: 12, y: 0, rot: 0, props: {} },
        { id: "lamp", kind: "led", x: 30, y: 0, rot: 0, props: {}, label: "Y" },
      ], wires: [
        { id: "a0", from: { part: "source", pin: "o" }, to: { part: "gate", pin: "i0" } },
        { id: "a1", from: { part: "source", pin: "o" }, to: { part: "gate", pin: "i1" } },
        { id: "y", from: { part: "gate", pin: "o" }, to: { part: "lamp", pin: "i" } },
      ],
    } },
  };
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "camera.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue("Camera recovery");
  await selectView(page, "3D");
  const dock = page.getByRole("group", { name: "Camera", exact: true });
  const fit = dock.getByRole("button", { name: "Fit circuit", exact: true });
  const selection = dock.getByRole("button", { name: "Fit selection", exact: true });
  await expect(fit).toBeEnabled();
  await settled(page);
  await openCamera(page);
  await expect(selection).toBeDisabled();
  const baseline = await page.evaluate(() => {
    const s = (window as unknown as { __forge3d: CameraProofView }).__forge3d.editor.get();
    return { circuits: s.project.circuits, history: s.past.length, redo: s.future.length, camera: s.camera };
  });
  await fit.click();
  await settled(page);
  const full = await pose(page);
  const gate = await point(page, 16, 2);
  if (info.project.use.hasTouch) await page.touchscreen.tap(gate.x, gate.y);
  else await page.mouse.click(gate.x, gate.y);
  await openCamera(page);
  await expect(selection).toBeEnabled();
  await selection.click();
  await settled(page);
  expect((await pose(page)).vh).toBeLessThan(full.vh);

  const canvas = await page.locator(".scene3d-gl canvas").boundingBox();
  expect(canvas).not.toBeNull();
  const center = { x: canvas!.x + canvas!.width * .65, y: canvas!.y + canvas!.height * .6 };
  const beforeGesture = await pose(page);
  if (info.project.use.hasTouch) {
    await openCamera(page);
    await expect(page.locator(".cs-camera-gestures")).toContainText("two fingers");
    await page.keyboard.press("Escape");
    // Start on the selected gate, then add a second finger: this must become a camera gesture, not a part edit.
    const start = await point(page, 16, 2);
    const cdp = await context.newCDPSession(page);
    const first = { id: 1, x: start.x + 100, y: start.y + 20 };
    const second = { id: 2, x: Math.min(canvas!.x + canvas!.width - 40, first.x + 110), y: start.y + 50 };
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ ...first, x: start.x, y: start.y }] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [first] });
    await expect.poll(() => page.evaluate(() => {
      const s = (window as unknown as { __forge3d: CameraProofView }).__forge3d.editor.get();
      return s.project.circuits[s.project.main]!.parts.find((part) => part.id === "gate")!.x;
    })).not.toBe(12);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [first, second] });
    await expect.poll(() => page.evaluate(() => {
      const s = (window as unknown as { __forge3d: CameraProofView }).__forge3d.editor.get();
      return s.project.circuits[s.project.main]!.parts.find((part) => part.id === "gate")!.x;
    })).toBe(12);
    for (let step = 1; step <= 10; step++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [
        { ...first, x: first.x - step * 4, y: first.y + step * 2 },
        { ...second, x: second.x + step * 8, y: second.y + step * 2 },
      ] });
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect.poll(async () => difference((await pose(page)).dir, beforeGesture.dir)).toBeGreaterThan(.05);
    await expect.poll(async () => Math.abs((await pose(page)).vh - beforeGesture.vh)).toBeGreaterThan(.1);
    await fit.click();
    await settled(page);
    const afterPinch = await pose(page);
    // A one-finger floor gesture pans, including after both fingers have lifted.
    const floorPoint = await page.evaluate((canvas) => {
      for (const fraction of [.2, .5, .8]) {
        const point = { x: canvas.x + canvas.width * fraction, y: canvas.y + canvas.height * .16 };
        // Properties floats above the full-size canvas. Start and finish on the exposed floor.
        if ([0, 80].every((offset) => document.elementFromPoint(point.x + offset, point.y)?.closest(".scene3d-gl"))) return point;
      }
      return null;
    }, canvas!);
    expect(floorPoint).not.toBeNull();
    const floor = { id: 3, ...floorPoint! };
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [floor] });
    for (let step = 1; step <= 8; step++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ ...floor, x: floor.x + step * 10 }] });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect.poll(async () => difference((await pose(page)).t, afterPinch.t)).toBeGreaterThan(.1);
    await cdp.detach();
  } else {
    await page.keyboard.down("Alt");
    await page.mouse.move(center.x, center.y);
    await page.mouse.down();
    await page.mouse.move(center.x - 110, center.y - 35, { steps: 12 });
    await page.mouse.up();
    await page.keyboard.up("Alt");
    await expect.poll(async () => difference((await pose(page)).dir, beforeGesture.dir)).toBeGreaterThan(.05);
    const orbit = await pose(page);
    await page.keyboard.down("Shift");
    await page.mouse.down({ button: "right" });
    await page.mouse.move(center.x + 160, center.y + 30, { steps: 12 });
    await page.mouse.up({ button: "right" });
    await page.keyboard.up("Shift");
    await expect.poll(async () => difference((await pose(page)).t, orbit.t)).toBeGreaterThan(.1);
    const oldHeight = (await pose(page)).vh;
    await page.keyboard.press("Control+-");
    await settled(page);
    expect((await pose(page)).vh).toBeGreaterThan(oldHeight);
  }

  const chosenAngle = (await pose(page)).dir;
  if (info.project.use.hasTouch) await fit.click();
  else await page.keyboard.press("Shift+1");
  await settled(page);
  expect(difference((await pose(page)).dir, chosenAngle)).toBeLessThan(.03);
  const corners = fixture.circuits.main!.parts.flatMap((part) => {
    const r = partBounds(part, fixture);
    return [r.x, r.x + r.w].flatMap((x) => [r.y, r.y + r.h].map((y) => ({ x, y })));
  });
  for (const corner of corners) {
    const p = await point(page, corner.x, corner.y);
    expect(p.x).toBeGreaterThan(canvas!.x + 20);
    expect(p.x).toBeLessThan(canvas!.x + canvas!.width - 20);
    expect(p.y).toBeGreaterThan(canvas!.y + 20);
    expect(p.y).toBeLessThan(canvas!.y + canvas!.height - 65);
  }
  const fitted = (await pose(page)).vh;
  await cameraAction(page, "Zoom in");
  await settled(page);
  expect((await pose(page)).vh).toBeLessThan(fitted);
  await cameraAction(page, "Reset view angle");
  await settled(page);
  expect(difference((await pose(page)).dir, full.dir)).toBeLessThan(.01);
  const after = await page.evaluate(() => {
    const s = (window as unknown as { __forge3d: CameraProofView }).__forge3d.editor.get();
    return { circuits: s.project.circuits, history: s.past.length, redo: s.future.length, camera: s.camera };
  });
  expect(after).toEqual(baseline);
  const boxes = await dock.locator("button").evaluateAll((buttons) => buttons.map((button) => { const box = button.getBoundingClientRect(); return { width: box.width, height: box.height }; }));
  expect(boxes.every((box) => box.width >= 44 && box.height >= 44)).toBe(true);
  const ax = await new AxeBuilder({ page }).include(".editor").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(ax.violations).toEqual([]);
  expect(errors).toEqual([]);
  await page.mouse.move(0, 0);
  const path = info.outputPath("camera-recovery.png");
  await page.screenshot({ path });
  await info.attach("camera-recovery", { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-camera-recovery-${page.viewportSize()!.width}x${page.viewportSize()!.height}${info.project.use.hasTouch ? "-touch" : ""}.png`));
  const diagnostic = await page.evaluate(() => {
    const entries = (window as unknown as { __forge3dAll?: { interactive: boolean; graphics: unknown; perf: unknown; renderer: { domElement: HTMLCanvasElement } }[] }).__forge3dAll ?? [];
    return entries.filter((entry) => entry.renderer.domElement.isConnected).map((entry) => ({ graphics: entry.graphics, perf: entry.perf, interactive: entry.interactive }));
  });
  await writeFile(info.outputPath("camera-graphics.json"), JSON.stringify(diagnostic, null, 2));
});

test("lesson camera recovery stays clear of Properties", async ({ page }, info) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  await page.locator(".cs-home-more > summary").click();
  await page.getByRole("button", { name: /Play.*First wire/ }).click();
  await expect(page.locator(".lv-card")).toContainText("Make the light turn on");
  await selectView(page, "3D");
  const dock = page.getByRole("group", { name: "Camera", exact: true });
  const fit = dock.getByRole("button", { name: "Fit circuit", exact: true });
  await expect(fit).toBeEnabled();
  await fit.click();
  await settled(page);
  const project = await page.evaluate(() => (window as unknown as { __forge3d: CameraProofView }).__forge3d.editor.get().project);
  const lamp = project.circuits[project.main]!.parts.find((part) => part.id === "io_Y")!;
  const bounds = partBounds(lamp, project);
  const position = await point(page, bounds.x + bounds.w / 2, bounds.y + bounds.h / 2);
  if (info.project.use.hasTouch) await page.touchscreen.tap(position.x, position.y);
  else await page.mouse.click(position.x, position.y);
  const properties = page.locator(".cs-game-properties-trigger");
  await expect(properties).toBeVisible();
  const dockBox = await dock.boundingBox();
  const propertiesBox = await properties.boundingBox();
  expect(dockBox).not.toBeNull(); expect(propertiesBox).not.toBeNull();
  expect(overlaps(dockBox!, propertiesBox!)).toBe(false);
  // First wire deliberately has no parts hotbar. Later lessons reserve the same lower strip.
  const stage = await page.locator(".stage").boundingBox();
  expect(dockBox!.y + dockBox!.height).toBeLessThan(stage!.y + stage!.height - 110);
  await properties.click();
  const panel = page.locator(".cs-game-properties-panel");
  await expect(panel).toBeVisible();
  expect(overlaps((await dock.boundingBox())!, (await panel.boundingBox())!)).toBe(false);
  if (info.project.use.hasTouch) {
    // A phone cannot fit the property dialog and camera dock beside each other. Hide the covered
    // group (including its tab stops) until the dialog closes, then restore the same recovery action.
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(dock).toBeHidden();
  }
  await panel.getByRole("button", { name: "Close", exact: true }).click();
  await expect(fit).toBeVisible();
  await expect(fit).toBeEnabled();
  expect(overlaps((await dock.boundingBox())!, (await properties.boundingBox())!)).toBe(false);
  await fit.click();
  await settled(page);
  await page.mouse.move(0, 0);
  const ax = await new AxeBuilder({ page }).include(".editor").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(ax.violations).toEqual([]);
  const path = info.outputPath("lesson-camera-recovery.png");
  await page.screenshot({ path });
  await info.attach("lesson-camera-recovery", { path, contentType: "image/png" });
});

test.describe("selected GPU gate framing", () => {
  test.use({ viewport: { width: 1280, height: 720 }, contextOptions: { reducedMotion: "no-preference" } });
  test("Fit selection contains every shader sleeve and readable port value", async ({ page }, info) => {
    test.skip(!!info.project.use.hasTouch, "Desktop captures the1280×720 GPU regression; touch recovery runs above.");
    await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
    await page.goto("/#/");
    await openLegacyFlatGpu(page);
    await selectView(page, "3D");
    const dock = page.getByRole("group", { name: "Camera", exact: true });
    await expect(dock.getByRole("button", { name: "Fit circuit", exact: true })).toBeEnabled();
    await settled(page);
    const project = await page.evaluate(() => (window as unknown as { __forge3d: CameraProofView }).__forge3d.editor.get().project);
    const shader = project.circuits[project.main]!.parts.find((part) => part.label === "shader")!;
    const bounds = partBounds(shader, project);
    const center = await point(page, bounds.x + bounds.w / 2, bounds.y + bounds.h / 2);
    await page.mouse.click(center.x, center.y);
    await openCamera(page);
    const fit = dock.getByRole("button", { name: "Fit selection", exact: true });
    await expect(fit).toBeEnabled();
    const before = await pose(page);
    await fit.click();
    await settled(page);
    expect(difference((await pose(page)).dir, before.dir)).toBeLessThan(.01);
    const canvas = (await page.locator(".scene3d-gl canvas").boundingBox())!;
    expect(canvas.width).toBeCloseTo((await page.locator(".stage").boundingBox())!.width, 0);
    const layout = await page.evaluate(({ rects, shaderId }) => {
      const view = (window as unknown as { __forge3d: CameraProofView }).__forge3d;
      return { pose: view.pose(), bodies: rects.map((r) => {
        const points = [r.x, r.x + r.w].flatMap((x) => [r.y, r.y + r.h].flatMap((y) => [0, r.top].map((height) => view.screenOf(x, y, height))));
        return { ...r, x0: Math.min(...points.map((p) => p.x)), x1: Math.max(...points.map((p) => p.x)), y0: Math.min(...points.map((p) => p.y)), y1: Math.max(...points.map((p) => p.y)) };
      }), labels: [...document.querySelectorAll<HTMLElement>(".cs-signal3d-port")].map((label) => ({ part: label.dataset.signalPart, text: label.textContent, hidden: label.hidden, transform: label.style.transform, selected: label.dataset.signalPart === shaderId })) };
    }, { rects: project.circuits[project.main]!.parts.map((part) => ({ ...partBounds(part, project), id: part.id, label: part.label, top: part.kind === "xor" ? .11 : .14 })), shaderId: shader.id });
    await writeFile(info.outputPath("selected-camera-layout.json"), JSON.stringify(layout, null, 2));
    const labels = page.locator(`.cs-signal3d-port[data-signal-part="${shader.id}"]:visible`);
    await expect(labels).toHaveCount(3);
    for (const label of await labels.all()) {
      const box = (await label.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(canvas.x + 4);
      expect(box.x + box.width).toBeLessThanOrEqual(canvas.x + canvas.width - 4);
      expect(box.y).toBeGreaterThanOrEqual(canvas.y + 4);
      expect(box.y + box.height).toBeLessThanOrEqual(canvas.y + canvas.height - 4);
    }
    for (const pin of placedPins(shader, project)) {
      for (const dx of [-.31, .31]) for (const dy of [-.31, .31]) {
        const p = await page.evaluate(({ x, y }) => (window as unknown as { __forge3d: CameraProofView }).__forge3d.screenOf(x, y, .034), { x: pin.pos.x + dx, y: pin.pos.y + dy });
        expect(p.x).toBeGreaterThanOrEqual(canvas.x + 12);
        expect(p.x).toBeLessThanOrEqual(canvas.x + canvas.width - 12);
        expect(p.y).toBeGreaterThanOrEqual(canvas.y + 12);
        expect(p.y).toBeLessThanOrEqual(canvas.y + canvas.height - 12);
      }
    }
    await page.mouse.move(0, 0);
    const path = info.outputPath("selected-gpu-shader-ports.png");
    await page.screenshot({ path });
    await info.attach("selected-gpu-shader-ports", { path, contentType: "image/png" });
    const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
    await mkdir(directory, { recursive: true });
    await copyFile(path, resolve(directory, "forge-camera-selected-gpu-shader-ports-1280x720.png"));
  });
});
