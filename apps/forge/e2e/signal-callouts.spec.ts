import { openLegacyFlatGpu } from "./fixtures/legacy-flat-gpu";
import { cameraAction, selectView } from "./editor-controls";
import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import { partBounds, placedPins } from "../src/model/geometry";
import type { Project } from "../src/model/types";
import { chooseSignalMode, expectNoSignalTraffic } from "./signal-modes";

interface SignalProofView {
  pose(): { anim: boolean };
  screenOf(x: number, y: number, height?: number): { x: number; y: number };
  state(): unknown;
  editor: { get(): { project: Project; past: unknown[]; future: unknown[] } };
}

test("GPU port callouts remain attached to physical sleeves across desktop and touch framing", async ({ page }, info) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  await openLegacyFlatGpu(page);
  const pause = page.getByRole("button", { name: "Pause", exact: true });
  if (await pause.isVisible()) await pause.click();
  await selectView(page, "3D");
  const dock = page.getByRole("group", { name: "Camera", exact: true });
  try {
    await expect(dock.getByRole("button", { name: "Fit circuit", exact: true })).toBeEnabled({ timeout: 30_000 });
  } catch (error) {
    const state = await page.evaluate(() => {
      const view = (window as unknown as { __forge3d?: SignalProofView }).__forge3d;
      return { editor: view?.editor.get(), gesture: view?.state(), pose: view?.pose() };
    });
    await info.attach("camera-readiness", { body: JSON.stringify(state, null, 2), contentType: "application/json" });
    throw error;
  }
  const settled = () => expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: SignalProofView }).__forge3d.pose().anim)).toBe(false);
  await settled();
  const baseline = await page.evaluate(() => {
    const state = (window as unknown as { __forge3d: SignalProofView }).__forge3d.editor.get();
    return { project: state.project, past: state.past.length, future: state.future.length };
  });
  const circuit = baseline.project.circuits[baseline.project.main]!;
  const shader = circuit.parts.find((part) => part.label === "shader")!;
  const bounds = partBounds(shader, baseline.project);
  const center = await page.evaluate(({ x, y }) => (window as unknown as { __forge3d: SignalProofView }).__forge3d.screenOf(x, y, .12), {
    x: bounds.x + bounds.w / 2, y: bounds.y + bounds.h / 2,
  });
  if (info.project.use.hasTouch) await page.touchscreen.tap(center.x, center.y);
  else await page.mouse.click(center.x, center.y);
  await cameraAction(page, "Fit selection");
  await settled();
  const portLabels = page.locator(`.cs-signal3d-port[data-signal-part="${shader.id}"]:visible`);
  await expect(portLabels).toHaveCount(3);
  const layer = (await page.locator(".cs-signal3d-layer").boundingBox())!;
  const pins = placedPins(shader, baseline.project);
  const observations = await page.evaluate(({ pins, shaderId, layer }) => {
    const view = (window as unknown as { __forge3d: SignalProofView }).__forge3d;
    return pins.map((pin) => {
      const key = `${shaderId}:${pin.spec.dir}:${pin.spec.id}`;
      const label = document.querySelector<HTMLElement>(`[data-signal-port="${key}"]`)!;
      const leader = document.querySelector<SVGPathElement>(`[data-signal-leader="${key}"]`)!;
      const rect = label.getBoundingClientRect();
      const physical = view.screenOf(pin.pos.x, pin.pos.y, .028);
      const housing = view.screenOf(pin.pos.x, pin.pos.y, .165);
      const style = getComputedStyle(leader);
      return {
        key, hidden: label.hidden, leaderHidden: leader.hasAttribute("hidden"), path: leader.getAttribute("d"),
        rect: { x: rect.x - layer.x, y: rect.y - layer.y, w: rect.width, h: rect.height },
        physical: { x: physical.x - layer.x, y: physical.y - layer.y },
        housing: { x: housing.x - layer.x, y: housing.y - layer.y },
        stroke: style.strokeWidth, dash: style.strokeDasharray,
      };
    });
  }, { pins, shaderId: shader.id, layer });
  expect(observations.some((observation) => !observation.leaderHidden)).toBe(true);
  for (const item of observations) {
    expect(item.hidden).toBe(false);
    expect(item.rect.x).toBeGreaterThanOrEqual(0);
    expect(item.rect.y).toBeGreaterThanOrEqual(0);
    expect(item.rect.x + item.rect.w).toBeLessThanOrEqual(layer.width);
    expect(item.rect.y + item.rect.h).toBeLessThanOrEqual(layer.height);
    if (item.leaderHidden) continue;
    const coordinates = item.path!.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
    expect(coordinates).toHaveLength(4);
    expect(Math.abs(coordinates[0]! - item.physical.x)).toBeLessThan(.11);
    expect(Math.abs(coordinates[1]! - item.physical.y)).toBeLessThan(.11);
    expect(Math.abs(coordinates[1]! - item.housing.y)).toBeGreaterThan(2);
    expect(coordinates[2]!).toBeGreaterThanOrEqual(item.rect.x - 1);
    expect(coordinates[2]!).toBeLessThanOrEqual(item.rect.x + item.rect.w + 1);
    expect(coordinates[3]!).toBeGreaterThanOrEqual(item.rect.y - 1);
    expect(coordinates[3]!).toBeLessThanOrEqual(item.rect.y + item.rect.h + 1);
    expect(item.stroke).toBe("1px");
    expect(item.dash).not.toBe("none");
  }
  // The same placement pass continues to reserve whole label rectangles for moving words.
  const visibleBoxes = await portLabels.evaluateAll((labels) => labels.map((label) => {
    const rect = label.getBoundingClientRect();
    return { x: rect.x, y: rect.y, w: rect.width, h: rect.height };
  }));
  for (let i = 0; i < visibleBoxes.length; i++) for (let j = i + 1; j < visibleBoxes.length; j++) {
    const a = visibleBoxes[i]!, b = visibleBoxes[j]!;
    expect(a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y).toBe(false);
  }
  await page.mouse.move(0, 0);
  const path = info.outputPath("gpu-sleeve-callouts.png");
  await page.screenshot({ path });
  await info.attach("GPU sleeve callouts", { path, contentType: "image/png" });
  await info.attach("physical-anchor-observations", { body: JSON.stringify(observations, null, 2), contentType: "application/json" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-gpu-sleeve-callouts-${page.viewportSize()!.width}x${page.viewportSize()!.height}${info.project.use.hasTouch ? "-touch" : ""}.png`));
  await chooseSignalMode(page, "Hidden", !!info.project.use.hasTouch);
  await expect(page.locator(".cs-signal3d-layer")).toBeHidden();
  await expectNoSignalTraffic(page, "3D");
  const after = await page.evaluate(() => {
    const state = (window as unknown as { __forge3d: SignalProofView }).__forge3d.editor.get();
    return { project: state.project, past: state.past.length, future: state.future.length };
  });
  expect(after).toEqual(baseline);
  expect(errors).toEqual([]);
});
