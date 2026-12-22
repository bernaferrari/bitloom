import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import type { Project } from "../src/model/types";
import { partBounds } from "../src/model/geometry";
import { cameraAction, openCircuitNavigator, selectView } from "./editor-controls";
import { doubleTap } from "./native-touch";

test.use({ actionTimeout: 20_000 });

async function observed(page: Page) {
  return page.evaluate(async () => {
    const moduleUrl = performance.getEntriesByType("resource").map((entry) => entry.name).find((url) => /\/src\/state\/editor\.ts(?:\?|$)/.test(url))!;
    const { editor, engine } = await import(moduleUrl);
    const state = editor.get(), project = state.project as Project;
    const screen = project.circuits[project.main]!.parts.find((part) => part.kind === "screen")!;
    return { project, active: state.active as string, past: state.past.length, future: state.future.length, ticks: engine.ticks as number,
      framebuffer: [...engine.nodeByKey.get(screen.id).state.fb] as number[],
      written: [...engine.nodeByKey.get(screen.id).state.fbWritten] as number[],
      writeVersion: engine.nodeByKey.get(screen.id).state.fbWriteVersion as number,
      counter: engine.nodes.find((node: { part: { kind: string } }) => node.part.kind === "counter").state.q as number };
  });
}

async function choosePart(page: Page, id: string, touch: boolean) {
  await openCircuitNavigator(page, touch);
  const dialog = page.getByRole("dialog", { name: "Circuit map", exact: true });
  await dialog.getByRole("combobox", { name: "Component", exact: true }).selectOption(id);
  await dialog.getByRole("button", { name: "Back to circuit", exact: true }).click();
}

async function fit(page: Page, mode: string, touch: boolean) {
  if (mode === "Schematic") await page.getByRole("button", { name: "Zoom to fit", exact: true }).click();
  else {
    await cameraAction(page, "Fit circuit", touch);
    await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose().anim)).toBe(false);
  }
}

async function capture(page: Page, info: TestInfo, name: string) {
  await page.mouse.move(0, 0);
  const path = info.outputPath(`${name}.png`); await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
}

test("the three-stage GPU stays live and editable through every view and a round trip inside its shader", async ({ page }, info) => {
  test.setTimeout(180_000);
  const touch = !!info.project.use.hasTouch, errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  await page.getByRole("button", { name: "Open GPU: XOR shader", exact: true }).click();
  // The learning example runs at a deliberately readable clock rate. Wait for real work,
  // including known black writes, rather than assuming a particular wall-clock speed.
  await expect.poll(async () => (await observed(page)).written.every(Boolean), { timeout: 15_000 }).toBe(true);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  const start = await observed(page), main = start.project.circuits[start.project.main]!;
  expect(main.parts.map((part) => part.kind)).toEqual(["chip", "chip", "screen"]);
  const compute = main.parts[1]!, inside = start.project.circuits[String(compute.props.circuit)]!;
  const shader = inside.parts.find((part) => part.label === "shader")!, x = inside.parts.find((part) => part.kind === "number" && part.label === "X")!;
  for (const mode of ["Schematic", "2.5D", "3D"] as const) {
    await selectView(page, mode, touch); await fit(page, mode, touch);
    await expect(page.locator(mode === "Schematic" ? ".canvas [data-part]" : ".scene3d canvas").first()).toBeVisible();
    await expect(page.locator(mode === "Schematic" ? "[data-signal-pin]:visible" : ".cs-signal3d-port:visible")).toHaveCount(0);
    expect((await observed(page)).ticks).toBe(start.ticks);
    await capture(page, info, `gpu-three-stage-${mode === "Schematic" ? "2d" : mode === "2.5D" ? "iso" : "3d"}`);
  }
  const bounds = partBounds(compute, start.project);
  const point = await page.evaluate(({ x, y }) => (window as unknown as { __forge3d: { screenOf(x: number, y: number, height: number): { x: number; y: number } } }).__forge3d.screenOf(x, y, .12), { x: bounds.x + bounds.w / 2, y: bounds.y + bounds.h / 2 });
  if (touch) await doubleTap(page, point.x, point.y);
  else await page.mouse.dblclick(point.x, point.y);
  await expect.poll(async () => (await observed(page)).active).toBe(inside.id);
  const spatialEntry = await observed(page);
  expect(spatialEntry.ticks).toBe(start.ticks); expect(spatialEntry.framebuffer).toEqual(start.framebuffer);
  expect(spatialEntry.counter).toBe(start.counter);
  await page.locator(".crumbs").getByRole("button", { name: "GPU: XOR shader", exact: true }).click();
  await expect.poll(async () => (await observed(page)).active).toBe(start.project.main);
  const spatialReturn = await observed(page);
  expect(spatialReturn.ticks).toBe(start.ticks); expect(spatialReturn.framebuffer).toEqual(start.framebuffer);
  expect(spatialReturn.counter).toBe(start.counter);
  await selectView(page, "Schematic", touch);
  await choosePart(page, compute.id, touch);
  const panel = page.locator('.cs-pro-properties-panel[data-contextual-inspector="true"]');
  await panel.getByRole("button", { name: /^Open chip/ }).click();
  await expect.poll(async () => (await observed(page)).active).toBe(inside.id);
  expect((await observed(page)).ticks).toBe(start.ticks);
  await choosePart(page, x.id, touch);
  await expect(panel.getByText(/^Driven by the parent circuit\./)).toBeVisible();
  await expect(panel.locator(".bits-editor button, .bits-editor input")).toHaveCount(0);
  await choosePart(page, shader.id, touch);
  const beforeEdit = await observed(page);
  await panel.getByText("More about this part", { exact: true }).click();
  await panel.getByRole("combobox", { name: "Type", exact: true }).selectOption("and");
  const edited = await observed(page);
  expect(edited.project.circuits[inside.id]!.parts.find((part) => part.id === shader.id)!.kind).toBe("and");
  expect(edited.past).toBe(beforeEdit.past + 1); expect(edited.ticks).toBe(beforeEdit.ticks);
  expect(edited.counter).toBe(beforeEdit.counter); expect(edited.framebuffer).toEqual(beforeEdit.framebuffer);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  const restored = await observed(page);
  expect(restored.project).toEqual(beforeEdit.project); expect(restored.framebuffer).toEqual(beforeEdit.framebuffer);
  expect(restored.ticks).toBe(beforeEdit.ticks); expect(restored.counter).toBe(beforeEdit.counter);
  await page.getByRole("button", { name: "Redo", exact: true }).click();
  await page.locator(".crumbs").getByRole("button", { name: "GPU: XOR shader", exact: true }).click();
  const back = await observed(page);
  expect(back.active).toBe(start.project.main); expect(back.framebuffer).toEqual(beforeEdit.framebuffer);
  expect(back.ticks).toBe(beforeEdit.ticks); expect(back.counter).toBe(beforeEdit.counter);
  await page.getByRole("button", { name: "Run", exact: true }).click();
  await expect.poll(async () => (await observed(page)).writeVersion, { timeout: 15_000 }).toBeGreaterThanOrEqual(back.writeVersion + 256);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  expect((await observed(page)).framebuffer).not.toEqual(back.framebuffer);
  await expect(page.locator(".topbar")).not.toContainText("Compute colour");
  await selectView(page, "3D", touch); await fit(page, "3D", touch);
  await capture(page, info, "gpu-three-stage-edited-frame");
  expect(errors).toEqual([]);
});
