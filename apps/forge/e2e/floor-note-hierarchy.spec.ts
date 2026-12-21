import { openLegacyFlatGpu } from "./fixtures/legacy-flat-gpu";
import { openCamera, selectView } from "./editor-controls";
import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { partBounds } from "../src/model/geometry";
import type { Project } from "../src/model/types";

interface NoteView {
  pose(): { anim: boolean };
  screenOf(x: number, y: number, height?: number): { x: number; y: number };
  floorNotes(): { id: string; text: string; x: number; y: number; width: number; height: number; scale: number; fontPixels: number; origin: { x: number; y: number }; visible: boolean }[];
  noteDeckBounds(): { x0: number; y0: number; x1: number; y1: number };
  editor: { get(): { project: Project; past: unknown[]; future: unknown[] } };
}
const settle = (page: Page) => expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: NoteView }).__forge3d.pose().anim)).toBe(false);
const observations = (page: Page) => page.evaluate(() => (window as unknown as { __forge3d: NoteView }).__forge3d.floorNotes());
async function capture(page: Page, info: TestInfo, name: string) {
  await page.mouse.move(0, 0);
  const path = info.outputPath(`${name}.png`);
  await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-${name}-${page.viewportSize()!.width}x${page.viewportSize()!.height}${info.project.use.hasTouch ? "-touch" : ""}.png`));
}

test("floor notes retain their content and anchors while close-up typography recedes behind live circuit values", async ({ page }, info) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  for (const example of ["GPU: XOR shader", "Half adder"]) {
    if (example.startsWith("GPU")) await openLegacyFlatGpu(page);
    else await page.getByRole("button", { name: `Open ${example}`, exact: true }).click();
    const pause = page.getByRole("button", { name: "Pause", exact: true });
    if (await pause.isVisible() && await pause.isEnabled()) await pause.click();
    await selectView(page, "3D");
    const dock = page.getByRole("group", { name: "Camera", exact: true });
    const fit = dock.getByRole("button", { name: "Fit circuit", exact: true });
    await expect(fit).toBeEnabled({ timeout: 30_000 });
    await fit.click(); await settle(page);
    const baseline = await page.evaluate(() => {
      const state = (window as unknown as { __forge3d: NoteView }).__forge3d.editor.get();
      return { project: state.project, past: state.past.length, future: state.future.length };
    });
    const originalNotes = baseline.project.circuits[baseline.project.main]!.notes;
    const overview = await observations(page);
    const deck = await page.evaluate(() => (window as unknown as { __forge3d: NoteView }).__forge3d.noteDeckBounds());
    expect(overview.map(({ id, text }) => ({ id, text }))).toEqual(originalNotes.map(({ id, text }) => ({ id, text })));
    for (const note of overview) {
      expect(note.visible).toBe(true);
      expect(note.fontPixels).toBeLessThanOrEqual(20.1);
      expect(note.x).toBeGreaterThanOrEqual(deck.x0 * .1);
      expect(note.y).toBeGreaterThanOrEqual(deck.y0 * .1);
      expect(note.x + note.width).toBeLessThanOrEqual(deck.x1 * .1);
      expect(note.y + note.height).toBeLessThanOrEqual(deck.y1 * .1);
    }
    const canvas = (await page.locator(".scene3d-gl canvas").boundingBox())!;
    const projected = await page.evaluate((notes) => {
      const view = (window as unknown as { __forge3d: NoteView }).__forge3d;
      return notes.flatMap((note) => [note.x, note.x + note.width * note.scale].flatMap((x) => [note.y, note.y + note.height * note.scale].map((y) => view.screenOf(x / .1, y / .1, .0026))));
    }, overview);
    for (const point of projected) {
      expect(point.x).toBeGreaterThan(canvas.x + 10); expect(point.x).toBeLessThan(canvas.x + canvas.width - 10);
      expect(point.y).toBeGreaterThan(canvas.y + 10); expect(point.y).toBeLessThan(canvas.y + canvas.height - 60);
    }
    const name = example.startsWith("GPU") ? "gpu" : "half-adder";
    await capture(page, info, `floor-notes-${name}-overview`);
    const part = baseline.project.circuits[baseline.project.main]!.parts.find((item) => item.kind === "xor")!;
    const bounds = partBounds(part, baseline.project);
    const gateWidth = await page.evaluate(({ x, y, w, h }) => {
      const view = (window as unknown as { __forge3d: NoteView }).__forge3d;
      const points = [x, x + w].flatMap((px) => [y, y + h].map((py) => view.screenOf(px, py, .12)));
      return Math.max(...points.map((point) => point.x)) - Math.min(...points.map((point) => point.x));
    }, bounds);
    expect(gateWidth).toBeGreaterThan(name === "gpu" ? 40 : 70);
    const center = await page.evaluate(({ x, y }) => (window as unknown as { __forge3d: NoteView }).__forge3d.screenOf(x, y, .12), { x: bounds.x + bounds.w / 2, y: bounds.y + bounds.h / 2 });
    if (info.project.use.hasTouch) await page.touchscreen.tap(center.x, center.y);
    else await page.mouse.click(center.x, center.y);
    await openCamera(page);
    const focus = dock.getByRole("button", { name: "Fit selection", exact: true });
    await expect(focus).toBeEnabled();
    await focus.click(); await settle(page);
    const close = await observations(page);
    expect(close.map(({ id, text }) => ({ id, text }))).toEqual(overview.map(({ id, text }) => ({ id, text })));
    for (const note of close) {
      expect(note.visible).toBe(true);
      expect(note.fontPixels).toBeLessThanOrEqual(20.1);
      expect(note.origin.x).toBeCloseTo(note.x, 8);
      expect(note.origin.y).toBeCloseTo(note.y, 8);
    }
    if (name === "gpu") {
      const compute = close.find((note) => note.text.includes("Compute colour"))!;
      expect(compute.scale).toBeLessThan(.6);
      const labels = page.locator(`.cs-signal3d-port[data-signal-part="${part.id}"]:visible`);
      await expect(labels).toHaveCount(3);
      await expect(labels.filter({ hasText: "Y " })).toHaveCount(1);
    }
    await capture(page, info, `floor-notes-${name}-close`);
    await info.attach(`${name}-notes`, { body: JSON.stringify({ overview, close }, null, 2), contentType: "application/json" });
    await fit.click(); await settle(page);
    const restored = await observations(page);
    restored.forEach((note, index) => expect(note.scale).toBeCloseTo(overview[index]!.scale, 4));
    const after = await page.evaluate(() => {
      const state = (window as unknown as { __forge3d: NoteView }).__forge3d.editor.get();
      return { project: state.project, past: state.past.length, future: state.future.length };
    });
    expect(after).toEqual(baseline);
    await page.getByRole("button", { name: "Home", exact: true }).click();
  }
  const notesOnly: Project = { id: "notes-only", name: "Annotated idea", main: "main", updatedAt: 1,
    circuits: { main: { id: "main", name: "Main", parts: [], wires: [], notes: [{ id: "idea", x: 40, y: 30, text: "Start with a switch. Add a gate, then follow its result." }] } } };
  const file = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await file).setFiles({ name: "idea.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(notesOnly)) });
  await selectView(page, "3D");
  const fitNotes = page.getByRole("group", { name: "Camera", exact: true }).getByRole("button", { name: "Fit circuit", exact: true });
  await expect(fitNotes).toBeEnabled({ timeout: 30_000 });
  await fitNotes.click(); await settle(page);
  // Reduced-motion framing applies the camera immediately; the floor layout follows
  // on the next renderer frame, which is capped at30Hz on software graphics.
  await expect.poll(async () => Math.max(...(await observations(page)).map((note) => note.fontPixels))).toBeLessThanOrEqual(20.1);
  const isolated = await observations(page);
  expect(isolated).toHaveLength(1);
  expect(isolated[0]!.text).toBe(notesOnly.circuits.main!.notes[0]!.text);
  expect(isolated[0]!.fontPixels).toBeGreaterThan(10);
  expect(isolated[0]!.fontPixels).toBeLessThanOrEqual(20.1);
  const isolatedDeck = await page.evaluate(() => (window as unknown as { __forge3d: NoteView }).__forge3d.noteDeckBounds());
  expect(isolatedDeck.x0).toBe(37); // Only the note and normal margin; no phantom origin circuit.
  await capture(page, info, "floor-notes-only-fit");
  expect(errors).toEqual([]);
});
