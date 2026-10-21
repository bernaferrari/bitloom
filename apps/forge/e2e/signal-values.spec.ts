import { openCircuitNavigator } from "./editor-controls";
import { chooseSignalMode } from "./signal-modes";
import { openInspectorDetails, closeInspectorPanel, reopenSelectionInspector } from "./inspector-details";
import { openProjectOptions } from "./project-options";
import { copyFile, mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import type { Project } from "../src/model/types";

const fixture: Project = { id: "readable-buses", name: "Readable bus values", main: "main", updatedAt: 1, circuits: {
  main: { id: "main", name: "Main", notes: [], parts: [
    { id: "source", kind: "number", label: "Source", x: 0, y: 0, rot: 0, props: { bits: 32 } },
    { id: "inverter", kind: "not", label: "Inverter", x: 16, y: 0, rot: 0, props: { bits: 32 } },
    { id: "one", kind: "const", x: 0, y: 12, rot: 0, props: { bits: 1, value: 1 } },
    { id: "partial", kind: "merge", x: 8, y: 10, rot: 0, props: { bits: 8 } },
    { id: "copy", kind: "buf", label: "Partial bus", x: 20, y: 12, rot: 0, props: { bits: 8 } },
  ], wires: [
    { id: "source-inverter", from: { part: "source", pin: "o" }, to: { part: "inverter", pin: "i0" } },
    { id: "one-partial", from: { part: "one", pin: "o" }, to: { part: "partial", pin: "b3" } },
    { id: "partial-copy", from: { part: "partial", pin: "o" }, to: { part: "copy", pin: "i0" } },
  ] },
} };

async function exported(page: Page): Promise<Project> {
  const pending = page.waitForEvent("download");
  await openProjectOptions(page);
  await page.getByRole("button", { name: "Export", exact: true }).click();
  const download = await pending;
  return JSON.parse(await readFile((await download.path())!, "utf8")) as Project;
}

async function observeWidthPaint(page: Page) {
  await page.addInitScript(() => {
    const original = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function (...args: Parameters<typeof original>) {
      original.apply(this, args);
      if (args[0] !== "32" || !this.canvas.matches(".cv-wires") || !this.font.includes("6.5px")) return;
      const metrics = this.measureText(args[0]);
      const matrix = this.getTransform();
      const canvas = this.canvas.getBoundingClientRect();
      const points = [
        matrix.transformPoint({ x: args[1] - metrics.actualBoundingBoxLeft, y: args[2] - metrics.actualBoundingBoxAscent }),
        matrix.transformPoint({ x: args[1] + metrics.actualBoundingBoxRight, y: args[2] + metrics.actualBoundingBoxDescent }),
      ];
      const scale = canvas.width / this.canvas.width;
      const [start, end] = points;
      (window as Window & { width32Paint?: { x: number; y: number; width: number; height: number; zoom: number } }).width32Paint = {
        x: canvas.left + start!.x * scale, y: canvas.top + start!.y * scale,
        width: (end!.x - start!.x) * scale, height: (end!.y - start!.y) * scale, zoom: matrix.a * scale,
      };
    };
  });
}

async function widthIsClear(page: Page) {
  await expect.poll(() => page.evaluate(() => {
    const paint = (window as Window & { width32Paint?: { x: number; y: number; width: number; height: number; zoom: number } }).width32Paint;
    if (!paint || paint.zoom < 1 || paint.width <= 0 || paint.height <= 0) return { clear: false, paint };
    const pills = [...document.querySelectorAll<SVGGElement>("[data-signal-pin]")];
    const source = pills.find((pill) => pill.getAttribute("data-signal-pin") === "source:o");
    const input = pills.find((pill) => pill.getAttribute("data-signal-pin") === "inverter:i0");
    const output = pills.find((pill) => pill.getAttribute("data-signal-pin") === "inverter:o");
    const values = [source, input, output].map((pill) => pill?.querySelector("text")?.textContent);
    const collisions = pills.filter((pill) => {
      const rect = pill.querySelector("rect")!.getBoundingClientRect();
      return paint.x + paint.width > rect.left && paint.x < rect.right && paint.y + paint.height > rect.top && paint.y < rect.bottom;
    }).map((pill) => pill.getAttribute("data-signal-pin"));
    return { clear: values[0] === "0xFF00FF00" && values[1] === "0xFF00FF00" && values[2] === "0x00FF00FF" && !collisions.length, paint, values, collisions };
  })).toMatchObject({ clear: true });
}

test("wide values stay readable across formats, unknowns and signal navigation", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await observeWidthPaint(page);
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "buses.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue(fixture.name);
  const dialog = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  const components = dialog.getByRole("combobox", { name: "Component", exact: true });
  await openCircuitNavigator(page, !!info.project.use.hasTouch);
  await components.selectOption("source");
  await dialog.getByRole("spinbutton", { name: "Input value", exact: true }).fill("4278255360");
  await components.selectOption("inverter");
  await dialog.getByRole("button", { name: "Back to circuit", exact: true }).click();
  const inspector = page.locator('.cs-pro-properties-panel[data-contextual-inspector="true"] .right-panel');
  const signals = inspector.getByRole("region", { name: "Live signals", exact: true });
  const format = signals.getByRole("combobox", { name: "Signal value format", exact: true });
  const input = signals.locator('[data-signal-port-value="i0"]');
  const output = signals.locator('[data-signal-port-value="o"]');
  await expect(input).toHaveText("0xFF00FF00");
  await expect(output).toHaveText("0x00FF00FF");
  const sourcePart = page.locator('[data-part="source"]').first();
  const word = (await sourcePart.locator("text.mono-value").boundingBox())!;
  const stepper = (await sourcePart.locator(".num-up").boundingBox())!;
  expect(word.x + word.width).toBeLessThan(stepper.x - 1);
  await openInspectorDetails(page, "settings", !!info.project.use.hasTouch);
  const label = inspector.getByRole("textbox", { name: "Label", exact: true });
  await label.fill("Bitwise inverter");
  await label.press("Tab");
  const before = await exported(page);
  await format.selectOption("binary");
  await expect(input).toHaveText("1111 1111 0000 0000 1111 1111 0000 0000");
  await expect(output).toHaveText("0000 0000 1111 1111 0000 0000 1111 1111");
  const bounds = await format.boundingBox();
  expect(bounds!.height).toBeGreaterThanOrEqual(44);
  for (const value of await signals.locator("output").all())
    expect(await value.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
  // This layout check deliberately requests every value; contextual selection only labels the inverter.
  await chooseSignalMode(page, "All signals", !!info.project.use.hasTouch);
  await closeInspectorPanel(page, !!info.project.use.hasTouch);
  await page.getByRole("button", { name: "Zoom to fit", exact: true }).click();
  await widthIsClear(page);
  const path = info.outputPath("grouped-binary.png");
  await page.screenshot({ path });
  await info.attach("grouped-binary", { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-readable-buses-${info.project.name.replace("chromium-", "")}.png`));
  await reopenSelectionInspector(page, !!info.project.use.hasTouch);
  const camera = await page.locator(".cv-top > g").first().getAttribute("transform");
  await format.selectOption("decimal");
  await expect(input).toHaveText("4278255360");
  await expect(output).toHaveText("16711935");
  await openInspectorDetails(page, "trace", !!info.project.use.hasTouch);
  await signals.getByRole("button", { name: "Inspect Source, port Output", exact: true }).click();
  await expect(format).toHaveValue("decimal");
  await expect(output).toHaveText("4278255360");
  await openInspectorDetails(page, "trace", !!info.project.use.hasTouch);
  await signals.getByRole("button", { name: "Inspect Bitwise inverter, port A", exact: true }).click();
  await expect(output).toHaveText("16711935");
  await openCircuitNavigator(page, !!info.project.use.hasTouch);
  await components.selectOption("copy");
  await dialog.getByRole("button", { name: "Back to circuit", exact: true }).click();
  await expect(format).toHaveValue("decimal");
  await expect(input).toHaveText("XXXX 1XXX");
  await expect(output).toHaveText("XXXX 1XXX");
  await expect(signals).toContainText("Unknown bits stay in binary");
  expect(await exported(page)).toEqual(before);
  expect(await page.locator(".cv-top > g").first().getAttribute("transform")).toBe(camera);
  const accessibility = await new AxeBuilder({ page }).include(".editor").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(accessibility.violations).toEqual([]);
  await openCircuitNavigator(page, !!info.project.use.hasTouch);
  await dialog.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(dialog.getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
  await dialog.getByRole("button", { name: "Back to circuit", exact: true }).click();
  expect((await exported(page)).circuits.main!.parts.find((part) => part.id === "inverter")!.label).toBe("Inverter");
  // A rotated driver and a closer view must preserve both the classic bus width and exact live values.
  await openCircuitNavigator(page, !!info.project.use.hasTouch);
  await components.selectOption("source");
  await dialog.getByRole("button", { name: "Back to circuit", exact: true }).click();
  await openInspectorDetails(page, "settings", !!info.project.use.hasTouch);
  const rotate = inspector.getByRole("button", { name: /^Rotate/ });
  await rotate.focus();
  await rotate.press("Enter");
  expect((await exported(page)).circuits.main!.parts.find((part) => part.id === "source")!.rot).toBe(1);
  if (info.project.use.hasTouch) {
    await closeInspectorPanel(page, !!info.project.use.hasTouch);
    await page.getByRole("button", { name: "Zoom to fit", exact: true }).click();
  }
  await page.getByRole("button", { name: "Zoom in", exact: true }).click();
  await openCircuitNavigator(page, !!info.project.use.hasTouch);
  await components.selectOption("inverter");
  await dialog.getByRole("button", { name: "Back to circuit", exact: true }).click();
  await closeInspectorPanel(page, !!info.project.use.hasTouch);
  if (!info.project.use.hasTouch) {
    const canvas = (await page.locator(".cv-top").boundingBox())!;
    await page.mouse.move(canvas.x + canvas.width / 2, canvas.y + canvas.height / 2);
    await page.mouse.down({ button: "middle" });
    await page.mouse.move(canvas.x + canvas.width / 2 - 35, canvas.y + canvas.height / 2 + 50);
    await page.mouse.up({ button: "middle" });
  }
  await widthIsClear(page);
  const rotated = info.outputPath("rotated-bus-width.png");
  await page.screenshot({ path: rotated });
  await info.attach("rotated-bus-width", { path: rotated, contentType: "image/png" });
  await copyFile(rotated, resolve(directory, `forge-bus-width-rotated-${info.project.name.replace("chromium-", "")}.png`));
  expect((await exported(page)).circuits.main!.parts.find((part) => part.id === "source")!.rot).toBe(1);
  expect(errors).toEqual([]);
});
