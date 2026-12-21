import { expect, test } from "@playwright/test";
import { mkdir, copyFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chooseSignalMode } from "./signal-modes";
import { cameraAction, selectView } from "./editor-controls";
import { buildScene } from "../src/canvas/scene";
import type { Project } from "../src/model/types";

const fixture: Project = { id: "schematic-clarity", name: "Clear signals, quiet details", main: "c", updatedAt: 0, circuits: { c: {
  id: "c", name: "Main", notes: [], parts: [
    { id: "clock", kind: "clock", x: 0, y: 2, rot: 0, props: { hz: 1 } },
    { id: "counter", kind: "counter", label: "raster", x: 12, y: 0, rot: 0, props: { bits: 8 } },
    { id: "split", kind: "split", x: 21, y: 1, rot: 0, props: { bits: 8 } },
    { id: "merge", kind: "merge", x: 29, y: 1, rot: 0, props: { bits: 8 } },
    { id: "over-source", kind: "switch", x: 0, y: 15, rot: 0, props: {} },
    { id: "over-light", kind: "led", x: 24, y: 15, rot: 0, props: {} },
    { id: "under-source", kind: "switch", x: 0, y: 11, rot: 0, props: {} },
    { id: "under-light", kind: "led", x: 24, y: 21, rot: 0, props: {} },
  ], wires: [
    { id: "clock-wire", from: { part: "clock", pin: "o" }, to: { part: "counter", pin: "clk" } },
    { id: "bus", from: { part: "counter", pin: "q" }, to: { part: "split", pin: "i" } },
    ...Array.from({ length: 8 }, (_, bit) => ({ id: `bit-${bit}`, from: { part: "split", pin: `b${bit}` }, to: { part: "merge", pin: `b${bit}` } })),
    { id: "over", from: { part: "over-source", pin: "o" }, to: { part: "over-light", pin: "i" } },
    { id: "under", from: { part: "under-source", pin: "o" }, to: { part: "under-light", pin: "i" }, via: [{ x: 12, y: 12 }, { x: 12, y: 22 }] },
  ],
} } };

test("counter labels fit and crossing shoulders have no dark fitting", async ({ page }, info) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "clarity.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.getByRole("button", { name: "Zoom to fit", exact: true }).click();
  // Exercise the real counter through clock edges, rather than injecting a display value.
  await page.evaluate(async () => {
    const source = performance.getEntriesByType("resource").map(entry => entry.name).find(name => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { engine } = await import(source);
    for (let i = 0; i < 512 && engine.value(engine.netAt("counter", "q", "out"), 8).v !== 85; i++) engine.tick();
    engine.setInput("over-source", 1);
  });
  const counter = page.locator('.canvas [data-part="counter"]');
  await expect(counter.getByText("0x55", { exact: true })).toBeVisible();
  const boxes = await counter.locator("text").evaluateAll(texts => texts.map(text => {
    const box = text.getBoundingClientRect(); return { text: text.textContent, x: box.x, y: box.y, w: box.width, h: box.height };
  }));
  const word = boxes.find(box => box.text === "0x55")!;
  for (const label of boxes.filter(box => ["en", "clr", "max", "Q", "Counter"].includes(box.text ?? ""))) {
    expect(word.x < label.x + label.w && word.x + word.w > label.x && word.y < label.y + label.h && word.y + word.h > label.y, `value must not overlap ${label.text}`).toBe(false);
  }
  const hit = page.locator('.canvas [data-part-of="split"][data-pin="b0"]');
  expect((await hit.boundingBox())!.width).toBeGreaterThanOrEqual(17.9);
  const scene = buildScene(fixture.circuits.c!, fixture), bridge = scene.wireById.get("over")!.bridges[0]!;
  const index = Math.floor(bridge.length / 8), point = bridge[index]!, before = bridge[index - 1]!, after = bridge[index + 1]!;
  const length = Math.hypot(after.x - before.x, after.y - before.y);
  const sample = { x: point.x - (after.y - before.y) / length * 2.15, y: point.y + (after.x - before.x) / length * 2.15 };
  await expect.poll(() => page.evaluate(async sample => {
    const source = performance.getEntriesByType("resource").map(entry => entry.name).find(name => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor } = await import(source); const camera = editor.get().camera;
    const canvas = document.querySelector<HTMLCanvasElement>(".cv-wires")!, box = canvas.getBoundingClientRect();
    return canvas.getContext("2d")!.getImageData(Math.round((sample.x - camera.x) * camera.zoom * canvas.width / box.width), Math.round((sample.y - camera.y) * camera.zoom * canvas.height / box.height), 1, 1).data[3];
  }, sample)).toBeLessThan(12);
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images"); await mkdir(directory, { recursive: true });
  const path = info.outputPath("clarity.png"); await page.screenshot({ path });
  await copyFile(path, resolve(directory, `forge-schematic-clarity-${info.project.name}.png`));
  await selectView(page, "3D");
  const fit = page.getByRole("button", { name: "Fit circuit", exact: true });
  await expect(fit).toBeEnabled({ timeout: 30_000 }); await fit.click();
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d.pose().anim)).toBe(false);
  await page.screenshot({ path: resolve(directory, `forge-breakout-3d-${info.project.name}.png`) });
  await chooseSignalMode(page, "All signals", !!info.project.use.hasTouch);
  const contact = await page.evaluate(() => (window as any).__forge3d.screenOf(22, 1.37, .032));
  await page.mouse.click(contact.x, contact.y);
  await cameraAction(page, "Fit selection", !!info.project.use.hasTouch);
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d.pose().anim)).toBe(false);
  await page.screenshot({ path: resolve(directory, `forge-breakout-cutaway-${info.project.name}.png`) });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => page.evaluate(() => (window as any).__forge3d.signals().breakoutCarriers.length), { timeout: 20_000 }).toBeGreaterThan(0);
  const samples = await page.evaluate(() => new Promise<any[]>(resolve => {
    const seen: any[] = []; const start = performance.now();
    const read = () => {
      seen.push(...(window as any).__forge3d.signals().breakoutCarriers);
      if (performance.now() - start < 3000) requestAnimationFrame(read); else resolve(seen);
    }; requestAnimationFrame(read);
  }));
  const own = samples.filter(sample => sample.part === "split");
  expect(own.length).toBeGreaterThan(0);
  for (const sample of own) expect(sample.text).toBe(sample.bit % 2 === 0 ? "1" : "0");
  const first = own[0]!;
  expect(own.some(sample => sample.bit === first.bit && Math.hypot(sample.x - first.x, sample.y - first.y) > .003)).toBe(true);
  await page.screenshot({ path: resolve(directory, `forge-breakout-flow-${info.project.name}.png`) });
  await chooseSignalMode(page, "Hidden", !!info.project.use.hasTouch);
  const close = page.getByRole("button", { name: "Close panel", exact: true });
  if (await close.isVisible()) await close.click();
  await page.mouse.click(30, page.viewportSize()!.height - 130);
  await page.screenshot({ path: resolve(directory, `forge-breakout-tunnels-${info.project.name}.png`) });
});
