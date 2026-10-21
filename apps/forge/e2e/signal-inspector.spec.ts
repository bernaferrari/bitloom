import { selectView, openCircuitNavigator } from "./editor-controls";
import { openInspectorDetails } from "./inspector-details";
import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import type { Project } from "../src/model/types";

// Imported through Open file, like a shared design: the small colour-computation
// stage from the GPU example, with Number In parts to let a learner try inputs.
const fixture: Project = {
  id: "inspector-shader", name: "4-bit XOR shader", updatedAt: 1, main: "main",
  circuits: { main: { id: "main", name: "Main", notes: [], parts: [
    { id: "x", kind: "number", label: "X", x: 0, y: 0, rot: 0, props: { bits: 4 } },
    { id: "y", kind: "number", label: "Y", x: 0, y: 9, rot: 0, props: { bits: 4 } },
    { id: "shader", kind: "xor", label: "shader", x: 13, y: 4, rot: 0, props: { bits: 4, inputs: 2 } },
    { id: "colour", kind: "probe", label: "Colour", x: 26, y: 5, rot: 0, props: { bits: 4 } },
  ], wires: [
    { id: "x-to-shader", from: { part: "x", pin: "o" }, to: { part: "shader", pin: "i0" } },
    { id: "y-to-shader", from: { part: "y", pin: "o" }, to: { part: "shader", pin: "i1" } },
    { id: "shader-to-colour", from: { part: "shader", pin: "o" }, to: { part: "colour", pin: "i" } },
  ] } },
};

async function activate(locator: Locator, touch: boolean) {
  if (touch) await locator.tap();
  else { await locator.focus(); await locator.press("Enter"); }
}
async function storedProject(page: Page) {
  return page.evaluate(() => {
    const index = JSON.parse(localStorage.getItem("forge:projects") ?? "[]") as { id: string }[];
    for (const { id } of index) {
      const raw = localStorage.getItem(`forge:project:${id}`);
      if (raw && (JSON.parse(raw) as Project).name === "4-bit XOR shader") return raw;
    }
    return null;
  });
}
interface CameraPose { t: number[]; dir: number[]; vh: number; fov: number; radius: number; anim: boolean; ortho: boolean; zoom: number; top: number }
async function cameraPose(page: Page) {
  return page.evaluate(() => (window as unknown as { __forge3d?: { pose(): CameraPose } }).__forge3d?.pose());
}
function expectUnmovedCamera(actual: CameraPose | undefined, before: CameraPose | undefined) {
  expect(actual).toBeDefined(); expect(before).toBeDefined();
  expect(actual!.anim).toBe(false);
  expect(actual!.ortho).toBe(before!.ortho);
  // OrbitControls normalizes its direction every frame. Ignore floating-point
  // roundoff while rejecting any intentional pan, zoom or orbit.
  for (const key of ["vh", "fov", "radius", "zoom", "top"] as const) expect(actual![key]).toBeCloseTo(before![key], 12);
  for (const key of ["t", "dir"] as const) actual![key].forEach((number, index) => expect(number).toBeCloseTo(before![key][index]!, 12));
}
async function evidence(page: Page, info: TestInfo, name: string) {
  const path = info.outputPath(`${name}.png`);
  await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
}
async function accessibility(page: Page, info: TestInfo, name: string) {
  const result = await new AxeBuilder({ page }).include(".editor").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  await info.attach(`${name}-accessibility`, { body: JSON.stringify(result.violations, null, 2), contentType: "application/json" });
  expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
}

test("the Inspector follows a live four-bit shader without moving the camera or consuming undo", async ({ page }, info) => {
  test.setTimeout(120_000);
  const touch = !!info.project.use.hasTouch;
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  const file = page.waitForEvent("filechooser");
  await activate(page.getByRole("button", { name: "Open file", exact: true }), touch);
  await (await file).setFiles({ name: "shader.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue(fixture.name);
  await selectView(page, "Schematic", touch);

  const dialog = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  const components = dialog.getByRole("combobox", { name: "Component", exact: true });
  await openCircuitNavigator(page, touch);
  await components.selectOption("x");
  await dialog.getByRole("spinbutton", { name: "Input value", exact: true }).fill("7");
  await components.selectOption("y");
  await dialog.getByRole("spinbutton", { name: "Input value", exact: true }).fill("3");
  await components.selectOption("shader");
  await activate(dialog.getByRole("button", { name: "Back to circuit", exact: true }), touch);
  const inspector = page.locator('.cs-pro-properties-panel[data-contextual-inspector="true"] .right-panel');
  const signals = inspector.getByRole("region", { name: "Live signals", exact: true });
  const equation = signals.locator("[data-signal-observed-equation]");
  await expect(equation).toHaveAttribute("data-signal-observed-equation", "0111 XOR 0011 → 0100");
  await expect(signals.locator('[data-signal-port-value="i0"]')).toHaveText("0111");
  await expect(signals.locator('[data-signal-port-value="i1"]')).toHaveText("0011");
  await expect(signals.locator('[data-signal-port-value="o"]')).toHaveText("0100");
  await expect(signals.locator("[data-signal-port-value]")).toHaveCount(3);
  const ports = signals.locator(".cs-inspector-port-details");
  await expect(ports).not.toHaveAttribute("open", "");
  await expect(signals.locator(".cs-inspector-rule")).toContainText("Applies separately to each bit position.");
  await activate(ports.locator("summary"), touch);
  await expect(ports).toContainText("Input · 4 bits");

  // One deliberate document edit establishes history. Following a signal must
  // preserve that exact entry, rather than merely leave an empty history empty.
  await openInspectorDetails(page, "settings", touch);
  const label = inspector.getByRole("textbox", { name: "Label", exact: true });
  await label.fill("shader · colour");
  await label.press("Tab");
  await expect(inspector.locator(".insp-head h3")).toHaveText("shader · colour");
  await expect.poll(async () => (await storedProject(page))?.includes("shader · colour")).toBe(true);
  const before = (await storedProject(page))!;

  await selectView(page, "3D", touch);
  await expect(page.locator(".scene3d-gl canvas")).toBeVisible({ timeout: 30_000 });
  await expect.poll(async () => (await cameraPose(page) as { anim?: boolean } | undefined)?.anim).toBe(false);
  const pose = await cameraPose(page);
  await evidence(page, info, "signal-inspector-3d");
  await accessibility(page, info, "signal-inspector-3d");

  await openInspectorDetails(page, "trace", touch);
  await activate(signals.getByRole("button", { name: "Inspect X, port Output", exact: true }), touch);
  await expect(inspector.locator(".insp-head h3")).toHaveText("X");
  await expect(signals).toBeFocused();
  const input = inspector.getByRole("textbox", { name: "Input value", exact: true });
  await input.fill("5");
  await openInspectorDetails(page, "trace", touch);
  await activate(signals.getByRole("button", { name: "Inspect shader · colour, port A", exact: true }), touch);
  await expect(equation).toHaveAttribute("data-signal-observed-equation", "0101 XOR 0011 → 0110");
  await expect(signals).toBeFocused();
  await openInspectorDetails(page, "trace", touch);
  await activate(signals.getByRole("button", { name: "Inspect Colour, port Input", exact: true }), touch);
  await expect(inspector.locator(".insp-head h3")).toHaveText("Colour");
  await expect(signals.locator('[data-signal-port-value="i"]')).toHaveText("0110");
  await expect(signals).toBeFocused();
  await openInspectorDetails(page, "trace", touch);
  await activate(signals.getByRole("button", { name: "Inspect shader · colour, port Y", exact: true }), touch);
  await expect(equation).toHaveAttribute("data-signal-observed-equation", "0101 XOR 0011 → 0110");
  expectUnmovedCamera(await cameraPose(page), pose);
  expect(await storedProject(page)).toBe(before);
  expect(await inspector.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  expect(await signals.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  for (const neighbor of await signals.getByRole("button").all()) {
    const bounds = await neighbor.boundingBox();
    expect(bounds!.height).toBeGreaterThanOrEqual(44);
  }
  await evidence(page, info, "signal-inspector-live");
  await accessibility(page, info, "signal-inspector-live");

  await openCircuitNavigator(page, touch);
  await expect(dialog.getByRole("button", { name: "Undo", exact: true })).toBeEnabled();
  await expect(dialog.getByRole("button", { name: "Redo", exact: true })).toBeDisabled();
  await activate(dialog.getByRole("button", { name: "Undo", exact: true }), touch);
  await expect(dialog.getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
  await expect(dialog.getByRole("button", { name: "Redo", exact: true })).toBeEnabled();
  await activate(dialog.getByRole("button", { name: "Back to circuit", exact: true }), touch);
  await expect(inspector.locator(".insp-head h3")).toHaveText("shader");
  await expect(equation).toHaveAttribute("data-signal-observed-equation", "0101 XOR 0011 → 0110");
  expect(errors).toEqual([]);
});

test("Workshop Properties stays open while a learner follows connected ports", async ({ page }, info) => {
  const touch = !!info.project.use.hasTouch;
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  const file = page.waitForEvent("filechooser");
  await activate(page.getByRole("button", { name: "Open file", exact: true }), touch);
  await (await file).setFiles({ name: "workshop-shader.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ ...fixture, workshop: true })) });
  await expect(page.locator(".editor.gm")).toBeVisible();
  await openCircuitNavigator(page, touch);
  const dialog = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  const components = dialog.getByRole("combobox", { name: "Component", exact: true });
  await components.selectOption("x");
  await dialog.getByRole("spinbutton", { name: "Input value", exact: true }).fill("7");
  await components.selectOption("y");
  await dialog.getByRole("spinbutton", { name: "Input value", exact: true }).fill("3");
  await components.selectOption("shader");
  await activate(dialog.getByRole("button", { name: "Back to circuit", exact: true }), touch);
  await selectView(page, "3D", touch);
  await expect(page.locator(".scene3d-gl canvas")).toBeVisible({ timeout: 30_000 });
  await expect.poll(async () => (await cameraPose(page) as { anim?: boolean } | undefined)?.anim).toBe(false);
  const pose = await cameraPose(page);
  const trigger = page.getByRole("button", { name: "Properties", exact: true });
  await activate(trigger, touch);
  const panel = page.getByRole("dialog", { name: "Properties", exact: true });
  const signals = panel.getByRole("region", { name: "Live signals", exact: true });
  await expect(signals.locator("[data-signal-observed-equation]")).toHaveAttribute("data-signal-observed-equation", "0111 XOR 0011 → 0100");
  await openInspectorDetails(page, "trace", touch);
  await activate(signals.getByRole("button", { name: "Inspect X, port Output", exact: true }), touch);
  await expect(panel).toBeVisible();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(panel.locator(".insp-head h3")).toHaveText("X");
  await expect(signals).toBeFocused();
  await openInspectorDetails(page, "trace", touch);
  await activate(signals.getByRole("button", { name: "Inspect shader, port A", exact: true }), touch);
  await expect(panel.locator(".insp-head h3")).toHaveText("shader");
  await expect(signals).toBeFocused();
  await openInspectorDetails(page, "trace", touch);
  await activate(signals.getByRole("button", { name: "Inspect Colour, port Input", exact: true }), touch);
  await expect(panel.locator(".insp-head h3")).toHaveText("Colour");
  await expect(signals.locator('[data-signal-port-value="i"]')).toHaveText("0100");
  await expect(signals).toBeFocused();
  expectUnmovedCamera(await cameraPose(page), pose);
  await evidence(page, info, "workshop-signal-inspector");
  await accessibility(page, info, "workshop-signal-inspector");
  await activate(panel.getByRole("button", { name: "Close", exact: true }), touch);
  await expect(panel).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await activate(trigger, touch);
  await expect(panel.locator(".insp-head h3")).toHaveText("Colour");
  await activate(panel.getByRole("button", { name: "Close", exact: true }), touch);
  await openCircuitNavigator(page, touch);
  await expect(dialog.getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
  await expect(dialog.getByRole("button", { name: "Redo", exact: true })).toBeDisabled();
  await activate(dialog.getByRole("button", { name: "Back to circuit", exact: true }), touch);
  expect(errors).toEqual([]);
});
