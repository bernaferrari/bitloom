import { expect, test } from "@playwright/test";
import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { placedPins, partBounds } from "../src/model/geometry";
import { buildScene } from "../src/canvas/scene";
import type { Project } from "../src/model/types";
import { selectView } from "./editor-controls";

const fixture: Project = { id: "feedback-route", name: "Feedback stays outside", main: "main", updatedAt: 0, circuits: { main: {
  id: "main", name: "Main", notes: [], parts: [
    { id: "zero", kind: "const", x: 0, y: 0, rot: 0, props: { bits: 1, value: 0 } },
    { id: "gate", kind: "and", x: 8, y: 4, rot: 0, props: { inputs: 2, bits: 1 } },
    { id: "light", kind: "led", x: 18, y: 4, rot: 0, props: {} },
  ], wires: [
    { id: "upper", from: { part: "zero", pin: "o" }, to: { part: "gate", pin: "i0" } },
    { id: "lower", from: { part: "zero", pin: "o" }, to: { part: "gate", pin: "i1" } },
    { id: "result", from: { part: "gate", pin: "o" }, to: { part: "light", pin: "i" } },
  ],
} } };

for (const mode of ["Schematic", "3D"] as const) test(`${mode}: feedback replacement previews and commits around the body`, async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "feedback.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  if (mode === "3D") {
    await selectView(page, "3D");
    const fit = page.getByRole("button", { name: "Fit circuit", exact: true });
    await expect(fit).toBeEnabled({ timeout: 30_000 }); await fit.click();
    await expect.poll(() => page.evaluate(() => (window as any).__forge3d.pose().anim)).toBe(false);
  } else await page.getByRole("button", { name: "Zoom to fit", exact: true }).click();
  const point = async (id: string) => {
    if (mode === "Schematic") {
      const box = (await page.locator(`.canvas [data-part-of="gate"][data-pin="${id}"]`).boundingBox())!;
      return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    }
    const pin = placedPins(fixture.circuits.main!.parts[1]!, fixture).find(pin => pin.spec.id === id)!;
    return page.evaluate(pos => (window as any).__forge3d.screenOf(pos.x, pos.y, .03), pin.pos);
  };
  const from = await point("o"), to = await point("i1");
  await page.mouse.move(from.x, from.y); await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  const preview = page.getByRole("status", { name: "Wire connection", exact: true });
  await expect(preview).toHaveAttribute("data-wire-status", "replace");
  const save = async (stage: string) => {
    const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images"); await mkdir(directory, { recursive: true });
    const file = info.outputPath(`${stage}.png`); await page.screenshot({ path: file });
    await copyFile(file, resolve(directory, `forge-feedback-${mode.toLowerCase()}-${stage}.png`));
  };
  await save("preview"); await page.mouse.up();
  const project = await page.evaluate(async () => {
    const source = performance.getEntriesByType("resource").map(entry => entry.name).find(name => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    return (await import(source)).editor.get().project as Project;
  });
  const circuit = project.circuits.main!, loop = circuit.wires.find(wire => wire.from.part === "gate" && wire.to.part === "gate")!;
  expect(loop).toBeDefined(); expect(circuit.wires.some(wire => wire.id === "lower")).toBe(false);
  const points = mode === "Schematic" ? buildScene(circuit, project).wireById.get(loop.id)!.pts
    : await page.evaluate(id => (window as any).__forge3d.wires().find((wire: any) => wire.id === id).points, loop.id);
  const body = partBounds(circuit.parts[1]!, project);
  for (let i = 1; i < points.length; i++) for (let step = 1; step < 100; step++) {
    const a = points[i - 1]!, b = points[i]!, x = a.x + (b.x - a.x) * step / 100, y = a.y + (b.y - a.y) * step / 100;
    expect(x > body.x + .01 && x < body.x + body.w - .01 && y > body.y + .01 && y < body.y + body.h - .01).toBe(false);
  }
  await save("connected");
});
