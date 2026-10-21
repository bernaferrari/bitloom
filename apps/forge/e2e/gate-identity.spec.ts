import { openCamera, openCircuitNavigator, selectView } from "./editor-controls";
import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test } from "@playwright/test";
import type { Project } from "../src/model/types";

interface IdentityView {
  screenOf(x: number, y: number, height?: number): { x: number; y: number };
  pose(): { anim: boolean; t: number[]; dir: number[]; vh: number };
  editor: { get(): { project: Project; past: unknown[]; future: unknown[] } };
}
const fixture: Project = {
  id: "gate-identity", name: "Shader identity", main: "main", updatedAt: 1,
  circuits: { main: { id: "main", name: "Main", notes: [], parts: [
    { id: "data", kind: "number", label: "A", x: 0, y: 0, rot: 0, props: { bits: 4 } },
    { id: "zero", kind: "const", label: "B", x: 0, y: 8, rot: 0, props: { bits: 4, value: 0 } },
    { id: "shader", kind: "xor", label: "shader", x: 18, y: 4, rot: 0, props: { bits: 4, inputs: 2 } },
    { id: "colour", kind: "probe", label: "Colour", x: 31, y: 5, rot: 0, props: { bits: 4 } },
  ], wires: [
    { id: "a", from: { part: "data", pin: "o" }, to: { part: "shader", pin: "i0" } },
    { id: "b", from: { part: "zero", pin: "o" }, to: { part: "shader", pin: "i1" } },
    { id: "colour", from: { part: "shader", pin: "o" }, to: { part: "colour", pin: "i" } },
  ] } },
};

test("a fitted XOR retains its engraved identity through native low-high-low inputs", async ({ page }, info) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  const file = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await file).setFiles({ name: "shader.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  const dialog = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  const component = dialog.getByRole("combobox", { name: "Component", exact: true });
  await openCircuitNavigator(page);
  await component.selectOption("shader");
  await dialog.getByRole("button", { name: "Back to circuit", exact: true }).click();
  await selectView(page, "3D");
  await openCamera(page);
  const fit = page.getByRole("group", { name: "Camera", exact: true }).getByRole("button", { name: "Fit selection", exact: true });
  await expect(fit).toBeEnabled({ timeout: 30_000 });
  await fit.click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: IdentityView }).__forge3d.pose().anim)).toBe(false);
  const baseline = await page.evaluate(() => {
    const view = (window as unknown as { __forge3d: IdentityView }).__forge3d, state = view.editor.get();
    return { pose: view.pose(), project: state.project, past: state.past.length, future: state.future.length };
  });
  const crop = await page.evaluate(() => {
    const view = (window as unknown as { __forge3d: IdentityView }).__forge3d;
    // Only the central engraving area: the housing perimeter, wires and status mark are outside it.
    const corners = [19.25, 21.35].flatMap((x) => [5.5, 6.5].map((y) => view.screenOf(x, y, .1205)));
    const left = Math.floor(Math.min(...corners.map((point) => point.x))), top = Math.floor(Math.min(...corners.map((point) => point.y)));
    return { x: left, y: top, width: Math.ceil(Math.max(...corners.map((point) => point.x))) - left, height: Math.ceil(Math.max(...corners.map((point) => point.y))) - top };
  });
  for (const [step, value] of [0, 1, 0].entries()) {
    await openCircuitNavigator(page);
    await component.selectOption("data");
    await dialog.getByRole("spinbutton", { name: "Input value", exact: true }).fill(String(value));
    await component.selectOption("shader");
    await dialog.getByRole("button", { name: "Back to circuit", exact: true }).click();
    await expect(page.locator('[data-signal-port="shader:out:o"]')).toHaveText(`Y 000${value}`);
    await page.mouse.move(0, 0);
    const engraving = await page.screenshot({ clip: crop });
    const inkRatio = await page.evaluate(async (base64) => {
      const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height), context = canvas.getContext("2d")!;
      context.drawImage(bitmap, 0, 0);
      const pixels = context.getImageData(0, 0, bitmap.width, bitmap.height).data;
      let ink = 0;
      for (let offset = 0; offset < pixels.length; offset += 4)
        if (pixels[offset]! * .2126 + pixels[offset + 1]! * .7152 + pixels[offset + 2]! * .0722 < 110) ink++;
      bitmap.close();
      return ink / (bitmap.width * bitmap.height);
    }, engraving.toString("base64"));
    // A blank ceramic shell has no dark pixels here. This verifies rendered lettering,
    // rather than trusting an observed signal or a mesh's `visible` flag alone.
    expect(inkRatio).toBeGreaterThan(.025);
    await info.attach(`engraving-${step}-${value}`, { body: engraving, contentType: "image/png" });
    const path = info.outputPath(`xor-${step}-${value}.png`);
    await page.screenshot({ path });
    await info.attach(`xor-${step}-${value}`, { path, contentType: "image/png" });
    const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
    await mkdir(directory, { recursive: true });
    await copyFile(path, resolve(directory, `forge-xor-identity-${step}-${value}-${page.viewportSize()!.width}x${page.viewportSize()!.height}${info.project.use.hasTouch ? "-touch" : ""}.png`));
  }
  const after = await page.evaluate(() => {
    const view = (window as unknown as { __forge3d: IdentityView }).__forge3d, state = view.editor.get();
    return { pose: view.pose(), project: state.project, past: state.past.length, future: state.future.length };
  });
  expect(after.project).toEqual(baseline.project);
  expect(after.past).toBe(baseline.past); expect(after.future).toBe(baseline.future);
  expect(after.pose.vh).toBeCloseTo(baseline.pose.vh);
  after.pose.t.forEach((value, index) => expect(value).toBeCloseTo(baseline.pose.t[index]!));
  after.pose.dir.forEach((value, index) => expect(value).toBeCloseTo(baseline.pose.dir[index]!));
  expect(errors).toEqual([]);
});
