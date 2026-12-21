import { expect, test } from "@playwright/test";
import { cameraAction, selectView } from "./editor-controls";
import type { Project } from "../src/model/types";
import { partBounds } from "../src/model/geometry";
import { doubleTap } from "./native-touch";

// Every viewport exercises trusted touch, including the two desktop-sized projects.
test.use({ hasTouch: true });

const fixture: Project = { id: "touch-chip", name: "Open a working chip", main: "main", updatedAt: 1,
  circuits: {
    main: { id: "main", name: "Main", notes: [], parts: [{ id: "chip", kind: "chip", x: 10, y: 4, rot: 0, props: { circuit: "inside" } }], wires: [] },
    inside: { id: "inside", name: "Inside", isChip: true, notes: [], parts: [
      { id: "input", kind: "switch", label: "Signal", x: 0, y: 0, rot: 0, props: {} },
      { id: "output", kind: "led", label: "Result", x: 12, y: 0, rot: 0, props: {} },
    ], wires: [{ id: "through", from: { part: "input", pin: "o" }, to: { part: "output", pin: "i" } }] },
  } };

for (const mode of ["2.5D", "3D"]) test(`${mode} opens a chip using touch events without compatibility dblclick or circuit history changes`, async ({ page }) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "chip.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await selectView(page, mode, true);
  await expect(page.getByRole("group", { name: "Camera", exact: true })).toBeVisible();
  await cameraAction(page, "Fit circuit", true);
  // Project the chip only once Fit has finished moving the spatial camera.
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose().anim)).toBe(false);
  const bounds = partBounds(fixture.circuits.main!.parts[0]!, fixture);
  const point = await page.evaluate(({ x, y }) => (window as unknown as { __forge3d: { screenOf(x: number, y: number, height: number): { x: number; y: number } } }).__forge3d.screenOf(x, y, .12), { x: bounds.x + bounds.w / 2, y: bounds.y + bounds.h / 2 });
  // Touch browsers need not synthesize a mouse double-click. Keep their real touch events,
  // while making any compatibility event unavailable to the editor.
  await page.evaluate(() => window.addEventListener("dblclick", (e) => e.stopImmediatePropagation(), true));
  await doubleTap(page, point.x, point.y);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { editor: { get(): { active: string } } } }).__forge3d.editor.get().active)).toBe("inside");
  const state = await page.evaluate(() => (window as unknown as { __forge3d: { editor: { get(): { past: unknown[]; future: unknown[]; instanceTrail: string[] } } } }).__forge3d.editor.get());
  expect(state.past).toHaveLength(0);
  expect(state.future).toHaveLength(0);
  expect(state.instanceTrail).toEqual(["chip"]);
});
