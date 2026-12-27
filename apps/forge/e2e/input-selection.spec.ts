import { cameraAction, openCircuitNavigator, selectView } from "./editor-controls";
import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { rotateLocal } from "../src/model/geometry";
import { partGeom } from "../src/model/library";
import type { Project } from "../src/model/types";

const fixture: Project = { id: "safe-input-selection", name: "Select without changing signals", main: "main", updatedAt: 1,
  circuits: { main: { id: "main", name: "Main", notes: [], wires: [], parts: [
    { id: "switch", kind: "switch", label: "Switch", x: 0, y: 0, rot: 0, props: {} },
    { id: "button", kind: "button", label: "Button", x: 0, y: 7, rot: 0, props: {} },
    { id: "number", kind: "number", label: "Number", x: 10, y: 0, rot: 0, props: { bits: 4 } },
    { id: "rotated", kind: "number", label: "Rotated number", x: 20, y: 0, rot: 1, props: { bits: 4 } },
  ] } } };

async function observed(page: Page) {
  return page.evaluate(async () => {
    const browser = window as Window & { inputSelectionModule?: string };
    // Use Vite's already loaded module URL, including its HMR version. Importing the bare path
    // beside a timestamped live import would create a second store and observe the wrong circuit.
    const source = browser.inputSelectionModule ??= performance.getEntriesByType("resource")
      .map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor, engine } = await import(source);
    const state = editor.get();
    return { selection: state.selection as string[], project: state.project, past: state.past.length, future: state.future.length,
      runtime: { inputs: ["switch", "button", "number", "rotated"].map((id) => engine.getInput(id)), ticks: engine.ticks, waves: engine.waves, version: engine.version, history: engine.history, traces: engine.traces.map((trace: { key: string }) => trace.key) } };
  });
}

async function point(page: Page, mode: string, id: string, zone: "body" | "up" | "down" = "body") {
  const part = fixture.circuits.main!.parts.find((candidate) => candidate.id === id)!;
  const g = partGeom(part, fixture);
  const local = zone === "body" ? { x: g.w * 5, y: g.h * 5 } : { x: g.w * 10 - 10.5, y: zone === "up" ? 5 : 15 };
  if (mode === "Schematic") {
    return page.locator(`.canvas [data-part="${id}"] .cv-lift > g`).evaluate((element, at) => {
      const p = new DOMPoint(at.x, at.y).matrixTransform((element as SVGGElement).getScreenCTM()!);
      return { x: p.x, y: p.y };
    }, local);
  }
  if (mode !== "Board preview" && (part.kind === "switch" || part.kind === "button")) {
    return page.evaluate((partId) => {
      const hardware = (window as unknown as { __forge3d: { ioHardware(): { id: string; at: { x: number; y: number } }[] } }).__forge3d.ioHardware().find((item) => item.id === partId);
      if (!hardware) throw new Error(`Missing rendered input hardware: ${partId}`);
      return hardware.at;
    }, id);
  }
  const p = rotateLocal({ x: local.x / 10, y: local.y / 10 }, g.w, g.h, part.rot);
  return page.evaluate(({ x, y, height }) => (window as unknown as { __forge3d: { screenOf(x: number, y: number, height: number): { x: number; y: number } } }).__forge3d.screenOf(x, y, height),
    { x: part.x + p.x, y: part.y + p.y, height: part.kind === "number" ? .1505 : .1005 });
}

async function closeInspector(page: Page, touch: boolean) {
  const panel = page.locator('.cs-pro-workspace-panels[data-open="true"]');
  if (!await panel.isVisible()) return;
  const close = panel.getByRole("button", { name: "Close panel", exact: true });
  // Docked, the panel has a column of its own: it goes back to the circuit summary and never covers the board.
  if (!await close.isVisible()) return;
  if (touch) await close.tap(); else await close.click();
  await expect(close).toBeHidden();
}

async function click(page: Page, mode: string, at: { x: number; y: number }, touch: boolean) {
  // This is an input-behavior proof, so do not click through a contextual Inspector.
  // Closing it leaves the circuit camera and projected control position unchanged.
  await closeInspector(page, touch);
  expect(await page.evaluate(({ mode, at }) => {
    const canvas = document.querySelector(mode === "Schematic" ? ".canvas" : ".scene3d-gl canvas");
    const hit = document.elementFromPoint(at.x, at.y);
    return !!canvas && !!hit && canvas.contains(hit);
  }, { mode, at }), `${mode} input target must be unobscured`).toBe(true);
  if (touch) await page.touchscreen.tap(at.x, at.y);
  else await page.mouse.click(at.x, at.y);
}

async function selectAndFit(page: Page, id: string, mode: string, touch: boolean) {
  await openCircuitNavigator(page, touch);
  const dialog = page.getByRole("dialog", { name: "Circuit map", exact: true });
  await dialog.getByRole("combobox", { name: "Component", exact: true }).selectOption(id);
  await dialog.getByRole("button", { name: "Back to circuit", exact: true }).click();
  if (mode !== "Schematic") {
    await cameraAction(page, "Fit selection", touch);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose().anim)).toBe(false);
  }
  await closeInspector(page, touch);
}

async function capture(page: Page, info: TestInfo, name: string) {
  await page.mouse.move(0, 0);
  const path = info.outputPath(`${name}.png`);
  await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
}

test("selection never operates inputs, while visible number steppers work across views and rotation", async ({ page }, info) => {
  test.setTimeout(180_000);
  const touch = !!info.project.use.hasTouch;
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "controls.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  const pause = page.getByRole("button", { name: "Pause", exact: true });
  if (await pause.isVisible() && await pause.isEnabled()) await pause.click();
  await closeInspector(page, touch);
  for (const mode of ["Schematic", "2.5D", "3D"]) {
    await selectView(page, mode);
    if (mode !== "Schematic") {
      const fit = page.getByRole("group", { name: "Camera", exact: true }).getByRole("button", { name: "Fit circuit", exact: true });
      await expect(fit).toBeEnabled({ timeout: 30_000 }); await fit.click();
      await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose().anim)).toBe(false);
    }
    await selectAndFit(page, "rotated", mode, touch);
    // Fit the whole circuit for native multi-selection, without changing its values.
    if (mode !== "Schematic") {
      await page.getByRole("group", { name: "Camera", exact: true }).getByRole("button", { name: "Fit circuit", exact: true }).click();
      await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose().anim)).toBe(false);
    }
    const before = await observed(page);
    await page.keyboard.down("Shift");
    for (const id of ["switch", "button", "number"]) {
      await click(page, mode, await point(page, mode, id), touch);
      await expect.poll(async () => (await observed(page)).selection).toContain(id);
      await click(page, mode, await point(page, mode, id), touch);
      await expect.poll(async () => (await observed(page)).selection).not.toContain(id);
    }
    await page.keyboard.up("Shift");
    const after = await observed(page);
    expect(after.runtime).toEqual(before.runtime);
    expect(after.project).toEqual(before.project);
    expect(after.past).toBe(before.past); expect(after.future).toBe(before.future);
    // Plain switch clicks remain immediate and momentary buttons still release to0.
    await click(page, mode, await point(page, mode, "switch"), touch);
    await expect.poll(async () => (await observed(page)).runtime.inputs[0]).toBe(1);
    await click(page, mode, await point(page, mode, "switch"), touch);
    await expect.poll(async () => (await observed(page)).runtime.inputs[0]).toBe(0);
    const buttonBefore = await observed(page);
    await click(page, mode, await point(page, mode, "button"), touch);
    const buttonAfter = await observed(page);
    const buttonTrace = buttonAfter.runtime.traces.indexOf("button");
    expect(buttonAfter.runtime.inputs[1]).toBe(0);
    expect(buttonAfter.runtime.history.slice(buttonBefore.runtime.history.length).map((sample: { v: number[] }) => sample.v[buttonTrace])).toEqual([1, 0]);
    for (const id of ["number", "rotated"]) {
      await selectAndFit(page, id, mode, touch);
      const index = id === "number" ? 2 : 3;
      const baseline = await observed(page);
      await click(page, mode, await point(page, mode, id), touch);
      expect((await observed(page)).runtime).toEqual(baseline.runtime);
      for (const [zone, value] of [["up", 1], ["down", 0], ["down", 15], ["up", 0]] as const) {
        await click(page, mode, await point(page, mode, id, zone), touch);
        await expect.poll(async () => (await observed(page)).runtime.inputs[index]).toBe(value);
      }
      await page.keyboard.down("Shift");
      const modified = await observed(page);
      await click(page, mode, await point(page, mode, id, "down"), touch);
      await page.keyboard.up("Shift");
      expect((await observed(page)).runtime).toEqual(modified.runtime);
      await capture(page, info, `input-controls-${mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d"}-${id}`);
    }
    expect((await observed(page)).project).toEqual(before.project);
    expect((await observed(page)).past).toBe(before.past);
  }
  // The board's physical DIP package has no visible ▲/▼ controls: its body selects safely.
  await selectView(page, "Board preview");
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose().anim)).toBe(false);
  const boardBefore = await observed(page);
  await click(page, "Board preview", await point(page, "Board preview", "number"), touch);
  await expect.poll(async () => (await observed(page)).selection).toContain("number");
  expect((await observed(page)).runtime).toEqual(boardBefore.runtime);
  await capture(page, info, "input-controls-board-selection");
  expect(errors).toEqual([]);
});
