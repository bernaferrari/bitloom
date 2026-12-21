import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { placedPins } from "../src/model/geometry";
import { buildScene } from "../src/canvas/scene";
import type { Project } from "../src/model/types";
import { cameraAction, selectView } from "./editor-controls";

type Point = { x: number; y: number };
type Mode = "Schematic" | "2.5D" | "3D";
type Spatial = {
  pose(): { anim: boolean };
  screenOf(x: number, y: number, h?: number): Point;
  wires(): { id: string; points: { x: number; y: number; h: number }[] }[];
};
const fixture: Project = { id: "wire-direction", name: "Either end, one clear connection", main: "main", updatedAt: 1,
  circuits: { main: { id: "main", name: "Main", notes: [], parts: [
    { id: "a", kind: "switch", label: "Source A", x: 0, y: 0, rot: 0, props: {} },
    { id: "b", kind: "switch", label: "Source B", x: 0, y: 14, rot: 0, props: {} },
    { id: "light", kind: "led", label: "Light", x: 20, y: 6, rot: 0, props: {} },
    { id: "spare", kind: "led", label: "Spare", x: 20, y: 14, rot: 0, props: {} },
  ], wires: [{ id: "existing", from: { part: "a", pin: "o" }, to: { part: "light", pin: "i" }, via: [{ x: 12, y: 1 }, { x: 12, y: 7 }] }] } } };

async function observed(page: Page) {
  return page.evaluate(async () => {
    const browser = window as Window & { wireDirectionModule?: string };
    const source = browser.wireDirectionModule ??= performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor, engine } = await import(source);
    const state = editor.get();
    return { project: state.project as Project, past: state.past.length as number, future: state.future.length as number,
      selection: state.selection as string[], lights: ["light", "spare"].map((id) => engine.value(engine.netAt(id, "i", "in"), 1)) };
  });
}
async function closeInspector(page: Page, touch: boolean) {
  // The persistent desktop rail lives outside the canvas. Only a floating panel can cover a port.
  const panel = page.locator('.cs-pro-workspace-panels[data-open="true"][data-docked="false"]');
  if (!await panel.isVisible()) return;
  const close = panel.getByRole("button", { name: "Close panel", exact: true });
  if (touch) await close.tap(); else await close.click();
  await expect(panel).toBeHidden();
}
async function atCanvas(page: Page, mode: Mode, at: Point) {
  expect(await page.evaluate(({ mode, at }) => {
    const canvas = document.querySelector(mode === "Schematic" ? ".canvas" : ".scene3d-gl canvas");
    const target = document.elementFromPoint(at.x, at.y);
    return !!canvas && !!target && canvas.contains(target);
  }, { mode, at }), `${mode}: the actual port must be unobscured`).toBe(true);
}
async function pin(page: Page, mode: Mode, part: string, id: string): Promise<Point> {
  if (mode === "Schematic") {
    const hit = page.locator(`.canvas [data-part-of="${part}"][data-pin="${id}"]`);
    await expect(hit).toBeInViewport({ ratio: 1 });
    const box = (await hit.boundingBox())!;
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  }
  const component = fixture.circuits.main!.parts.find((candidate) => candidate.id === part)!;
  const p = placedPins(component, fixture).find((candidate) => candidate.spec.id === id)!;
  return page.evaluate((at) => (window as unknown as { __forge3d: Spatial }).__forge3d.screenOf(at.x, at.y, .03), p.pos);
}
async function wireMiddle(page: Page, mode: Mode): Promise<Point> {
  if (mode === "Schematic") {
    const points = buildScene(fixture.circuits.main!, fixture).wireById.get("existing")!.px;
    let longest = 0, at = points[0]!;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1]!, b = points[i]!, distance = Math.hypot(b.x - a.x, b.y - a.y);
      if (distance > longest) { longest = distance; at = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
    }
    return page.locator(".canvas > g[transform]").evaluate((group, at) => {
      const screen = new DOMPoint(at.x, at.y).matrixTransform((group as SVGGElement).getScreenCTM()!);
      return { x: screen.x, y: screen.y };
    }, at);
  }
  return page.evaluate(() => {
    const view = (window as unknown as { __forge3d: Spatial }).__forge3d;
    const points = view.wires().find((wire) => wire.id === "existing")!.points;
    let longest = 0, at = points[0]!;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1]!, b = points[i]!, distance = Math.hypot(b.x - a.x, b.y - a.y);
      if (distance > longest) { longest = distance; at = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, h: (a.h + b.h) / 2 }; }
    }
    return view.screenOf(at.x, at.y, at.h);
  });
}
async function start(page: Page, mode: Mode, from: Point, touch: boolean) {
  await atCanvas(page, mode, from);
  const session = touch ? await page.context().newCDPSession(page) : null;
  if (session) await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ ...from, id: 1 }] });
  else { await page.mouse.move(from.x, from.y); await page.mouse.down(); }
  let current = from;
  return {
    async move(to: Point) {
      await atCanvas(page, mode, to);
      if (session) for (let i = 1; i <= 12; i++) await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: current.x + (to.x - current.x) * i / 12, y: current.y + (to.y - current.y) * i / 12, id: 1 }] });
      else await page.mouse.move(to.x, to.y, { steps: 12 });
      current = to;
    },
    async end() {
      if (session) { await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await session.detach(); }
      else await page.mouse.up();
    },
  };
}
async function evidence(page: Page, info: TestInfo, name: string) {
  const path = info.outputPath(`${name}.png`); await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-wire-direction-${name}-${info.project.name.replace("chromium-", "")}.png`));
}

for (const mode of ["Schematic", "2.5D", "3D"] as const) test(`${mode}: input-origin wiring and selected endpoint moves describe the end actually held`, async ({ page }, info) => {
  test.setTimeout(120_000);
  page.setDefaultTimeout(10_000);
  const touch = !!info.project.use.hasTouch, errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "wire-direction.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  if (mode !== "Schematic") {
    await selectView(page, mode, touch); await cameraAction(page, "Fit circuit", touch);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: Spatial }).__forge3d.pose().anim)).toBe(false);
  } else await page.getByRole("button", { name: "Zoom to fit", exact: true }).click();
  await closeInspector(page, touch);
  const original = await observed(page), preview = page.getByRole("status", { name: "Wire connection", exact: true });
  const suffix = mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d";

  const input = await pin(page, mode, "spare", "i"), output = await pin(page, mode, "b", "o");
  let gesture = await start(page, mode, input, touch);
  try {
    await expect(preview).toHaveAttribute("data-wire-mode", "new");
    await expect(preview).toHaveAttribute("data-wire-origin", "spare:i");
    await expect(preview.locator("strong")).toHaveText("Find an output for this input");
    const free = { x: (input.x + output.x) / 2, y: (input.y + output.y) / 2 };
    await gesture.move(free);
    await expect(preview).toHaveAttribute("data-wire-status", "dragging");
    if (mode === "Schematic") {
      const ends = await page.locator(".wire-draft").evaluate((node) => {
        const path = node as SVGPathElement, transform = path.getScreenCTM()!;
        return [path.getPointAtLength(0), path.getPointAtLength(path.getTotalLength())].map((p) => { const at = new DOMPoint(p.x, p.y).matrixTransform(transform); return { x: at.x, y: at.y }; });
      });
      expect(Math.hypot(ends[0]!.x - free.x, ends[0]!.y - free.y)).toBeLessThan(2);
      expect(Math.hypot(ends[1]!.x - input.x, ends[1]!.y - input.y)).toBeLessThan(2);
    }
    await evidence(page, info, `input-${suffix}`);
    await gesture.move(output);
    await expect(preview).toHaveAttribute("data-wire-status", "connect");
    await expect(preview).toContainText("Source B · Output (1 bit) → Spare · Input (1 bit)");
  } finally { await gesture.end(); }
  await expect.poll(async () => (await observed(page)).project.circuits.main!.wires.length).toBe(2);
  expect((await observed(page)).project.circuits.main!.wires.find((wire) => wire.to.part === "spare")).toMatchObject({ from: { part: "b", pin: "o" }, to: { part: "spare", pin: "i" } });
  expect((await observed(page)).lights[1]).toEqual({ v: 0, u: 0 });
  expect((await observed(page)).past).toBe(original.past + 1);
  await page.keyboard.press("ControlOrMeta+z");
  await expect.poll(async () => (await observed(page)).project).toEqual(original.project);
  await closeInspector(page, touch);

  const middle = await wireMiddle(page, mode); await atCanvas(page, mode, middle);
  if (touch) await page.touchscreen.tap(middle.x, middle.y); else await page.mouse.click(middle.x, middle.y);
  await expect.poll(async () => (await observed(page)).selection).toContain("existing");
  if (mode === "Schematic") await expect(page.locator('.canvas [data-wire="existing"] .wire-hit')).toBeVisible();
  await closeInspector(page, touch);
  const cancelled = await observed(page);
  const heldInput = await pin(page, mode, "light", "i"), otherInput = await pin(page, mode, "spare", "i");
  gesture = await start(page, mode, heldInput, touch);
  try {
    await gesture.move({ x: (heldInput.x + otherInput.x) / 2, y: (heldInput.y + otherInput.y) / 2 });
    await expect(preview).toHaveAttribute("data-wire-mode", "reattach");
    await expect(preview).toHaveAttribute("data-wire-origin", "light:i");
    await expect(preview.locator("strong")).toHaveText("Move input end");
    await expect(preview).toContainText("Light · Input (1 bit)");
    await expect(preview).toContainText("Fixed: Source A · Output (1 bit)");
    await page.keyboard.press("Escape");
  } finally { await gesture.end(); }
  await expect(preview).toHaveCount(0);
  const afterCancel = await observed(page);
  expect({ project: afterCancel.project, past: afterCancel.past, future: afterCancel.future }).toEqual({ project: cancelled.project, past: cancelled.past, future: cancelled.future });

  gesture = await start(page, mode, await pin(page, mode, "light", "i"), touch);
  try {
    await gesture.move(await pin(page, mode, "spare", "i"));
    await expect(preview).toHaveAttribute("data-wire-status", "connect");
    // On a valid drop the preview names the end being moved and its new destination.
    await expect(preview).toHaveAttribute("data-wire-mode", "reattach");
    await expect(preview).toHaveAttribute("data-wire-origin", "light:i");
    await expect(preview).toHaveAttribute("data-wire-target", "spare:i");
    await expect(preview.locator("strong")).toHaveText("Release to reconnect");
    await expect(preview.locator(".cs-wire-preview-ports")).toHaveText("Light · Input (1 bit) → Spare · Input (1 bit)");
    await evidence(page, info, `move-input-${suffix}`);
  } finally { await gesture.end(); }
  await expect.poll(async () => (await observed(page)).project.circuits.main!.wires[0]).toMatchObject({
    from: { part: "a", pin: "o" }, to: { part: "spare", pin: "i" },
  });
  expect((await observed(page)).project.circuits.main!.wires).toHaveLength(1);
  expect((await observed(page)).past).toBe(original.past + 1);
  await page.keyboard.press("ControlOrMeta+z");
  await expect.poll(async () => (await observed(page)).project).toEqual(original.project);
  await closeInspector(page, touch);

  const heldOutput = await pin(page, mode, "a", "o"), otherOutput = await pin(page, mode, "b", "o");
  gesture = await start(page, mode, heldOutput, touch);
  try {
    await gesture.move({ x: (heldOutput.x + otherOutput.x) / 2, y: (heldOutput.y + otherOutput.y) / 2 });
    await expect(preview).toHaveAttribute("data-wire-mode", "reattach");
    await expect(preview).toHaveAttribute("data-wire-origin", "a:o");
    await expect(preview.locator("strong")).toHaveText("Move output end");
    await expect(preview).toContainText("Fixed: Light · Input (1 bit)");
    await gesture.move(await pin(page, mode, "b", "o"));
    await expect(preview).toHaveAttribute("data-wire-status", "connect");
    await expect(preview).toHaveAttribute("data-wire-mode", "reattach");
    await expect(preview).toHaveAttribute("data-wire-origin", "a:o");
    await expect(preview).toHaveAttribute("data-wire-target", "b:o");
    await expect(preview.locator("strong")).toHaveText("Release to reconnect");
    await expect(preview.locator(".cs-wire-preview-ports")).toHaveText("Source A · Output (1 bit) → Source B · Output (1 bit)");
  } finally { await gesture.end(); }
  await expect.poll(async () => (await observed(page)).project.circuits.main!.wires[0]).toMatchObject({
    from: { part: "b", pin: "o" }, to: { part: "light", pin: "i" },
  });
  expect((await observed(page)).project.circuits.main!.wires).toHaveLength(1);
  expect((await observed(page)).past).toBe(original.past + 1);
  await page.keyboard.press("ControlOrMeta+z");
  await expect.poll(async () => (await observed(page)).project).toEqual(original.project);
  expect(errors).toEqual([]);
});
