import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { buildScene } from "../src/canvas/scene";
import type { Project } from "../src/model/types";

const widths = [1, 3, 8, 32];
const project: Project = { id: "capacity", name: "Wire capacity", main: "c", updatedAt: 0, circuits: { c: {
  id: "c", name: "Main", notes: [], parts: widths.flatMap((bits, row) => [
    { id: `source${bits}`, kind: "number", label: `${bits}-bit input`, x: 0, y: row * 7, rot: 0, props: { bits } },
    { id: `gate${bits}`, kind: "not", x: 28, y: row * 7, rot: 0, props: { bits } },
  ]), wires: widths.map(bits => ({ id: `wire${bits}`, from: { part: `source${bits}`, pin: "o" }, to: { part: `gate${bits}`, pin: "i0" } })),
} } };

test("bus capacities stay visually distinct on the real canvas", async ({ page }, info) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "capacity.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
  await page.getByRole("button", { name: "Zoom to fit", exact: true }).click();
  await expect(page.locator('.canvas [data-part="gate32"]')).toBeVisible();
  const scene = buildScene(project.circuits.c!, project);
  const points = widths.map(bits => {
    const wire = scene.wireById.get(`wire${bits}`)!;
    const a = wire.px[0]!, b = wire.px[wire.px.length - 1]!;
    return { bits, point: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
  });
  const measured = await page.evaluate(async points => {
    const source = performance.getEntriesByType("resource").map(entry => entry.name).find(name => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor } = await import(source);
    const camera = editor.get().camera;
    const canvas = document.querySelector<HTMLCanvasElement>(".cv-wires")!, box = canvas.getBoundingClientRect();
    const scale = canvas.height / box.height;
    return points.map(({ bits, point }) => {
      const x = Math.round((point.x - camera.x) * camera.zoom * scale);
      const y = Math.round((point.y - camera.y) * camera.zoom * scale);
      const pixels = canvas.getContext("2d")!.getImageData(x, y - 20, 1, 41).data;
      let area = 0;
      for (let i = 3; i < pixels.length; i += 4) area += pixels[i]! / 255;
      return { bits, area };
    });
  }, points);
  expect(measured[3]!.area).toBeGreaterThan(measured[0]!.area);
  const folder = resolve(process.cwd(), "../../docs/release-evidence/images");
  await mkdir(folder, { recursive: true });
  await page.screenshot({ path: resolve(folder, `forge-bus-capacity-${info.project.name}.png`) });
});
