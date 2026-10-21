import { openCircuitNavigator, selectView } from "./editor-controls";
import { openProjectOptions } from "./project-options";
import { copyFile, mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import type { Circuit, Part, Project, Wire } from "../src/model/types";

const part = (id: string, kind: string, x: number, y: number, props: Part["props"] = {}, label?: string): Part => ({
  id, kind, x, y, rot: 0, props, ...(label ? { label } : {}),
});
const wire = (id: string, a: string, ap: string, b: string, bp: string): Wire => ({
  id, from: { part: a, pin: ap }, to: { part: b, pin: bp },
});
const circuit = (id: string, name: string, parts: Part[], wires: Wire[] = []): Circuit => ({ id, name, parts, wires, notes: [], isChip: true });

function sourceProject(): Project {
  return {
    id: "clipboard-native-source", name: "Reusable NAND inverter", updatedAt: 1, main: "main",
    circuits: {
      main: { ...circuit("main", "Main", [
        part("a", "switch", 0, 4, {}, "A"), part("u", "chip", 14, 3, { circuit: "inverter" }, "Invert"), part("y", "led", 30, 4, {}, "Y"),
      ], [wire("a-u", "a", "o", "u", "i"), wire("u-y", "u", "o", "y", "i")]), isChip: false },
      inverter: circuit("inverter", "Inverter from NAND", [
        part("i", "switch", 0, 4, {}, "Input"), part("gate", "chip", 14, 3, { circuit: "nand" }), part("o", "led", 30, 4, {}, "Output"),
      ], [wire("a", "i", "o", "gate", "a"), wire("b", "i", "o", "gate", "b"), wire("y", "gate", "y", "o", "i")]),
      nand: circuit("nand", "NAND core", [
        part("a", "switch", 0, 0, {}, "A"), part("b", "switch", 0, 10, {}, "B"), part("g", "nand", 14, 4), part("y", "led", 30, 5, {}, "Y"),
      ], [wire("a", "a", "o", "g", "i0"), wire("b", "b", "o", "g", "i1"), wire("y", "g", "o", "y", "i")]),
      unrelated: circuit("unrelated", "Unused spare", [part("spare", "xor", 0, 0)]),
    },
  };
}

function destinationProject(): Project {
  return {
    id: "clipboard-native-destination", name: "Composed circuit", updatedAt: 1, main: "main",
    circuits: {
      main: { ...circuit("main", "Main", [part("kept", "number", -12, 16, { bits: 4 }, "Existing input")]), isChip: false },
      inverter: circuit("inverter", "Local chip to keep", [part("local", "or", 0, 0)]),
    },
  };
}

async function activate(locator: Locator, touch: boolean) {
  if (touch) await locator.tap();
  else { await locator.focus(); await locator.press("Enter"); }
}

async function openFile(page: Page, project: Project, touch: boolean) {
  const chooser = page.waitForEvent("filechooser");
  await activate(page.getByRole("button", { name: "Open file", exact: true }), touch);
  await (await chooser).setFiles({ name: "clipboard.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
  await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue(project.name);
  await selectView(page, "Schematic", touch);
}

async function exportedProject(page: Page, touch: boolean): Promise<Project> {
  const download = page.waitForEvent("download");
  await openProjectOptions(page);
  await activate(page.getByRole("button", { name: "Export", exact: true }), touch);
  const path = await (await download).path();
  return JSON.parse(await readFile(path!, "utf8")) as Project;
}

async function evidence(page: Page, info: TestInfo) {
  const path = info.outputPath("clipboard-composed.png");
  await page.screenshot({ path });
  await info.attach("clipboard-composed", { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-clipboard-composed-${info.project.name.replace("chromium-", "")}.png`));
}

async function readableChipCaption(page: Page, partId: string) {
  const component = page.locator(`.canvas [data-part="${partId}"]`);
  const caption = component.locator("[data-chip-caption]");
  await expect(caption).toBeVisible();
  await expect(caption).toHaveAttribute("aria-label", "Inverter from NAND");
  const layout = await component.evaluate((element) => {
    const box = (target: Element) => {
      const rect = target.getBoundingClientRect();
      return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
    };
    return {
      caption: box(element.querySelector("[data-chip-caption]")!),
      body: box(element.querySelector(".cv-lift .forge-layout-transition-fill-120ms")!),
      pins: Array.from(element.querySelectorAll(".pin-label"), box),
    };
  });
  expect(layout.caption.left).toBeGreaterThanOrEqual(layout.body.left - 0.5);
  expect(layout.caption.right).toBeLessThanOrEqual(layout.body.right + 0.5);
  expect(layout.caption.top).toBeGreaterThanOrEqual(layout.body.top - 0.5);
  expect(layout.caption.bottom).toBeLessThanOrEqual(layout.body.bottom + 0.5);
  for (const pin of layout.pins) {
    const overlap = layout.caption.left < pin.right - 0.5 && layout.caption.right > pin.left + 0.5 && layout.caption.top < pin.bottom - 0.5 && layout.caption.bottom > pin.top + 0.5;
    expect(overlap).toBe(false);
  }
}

test("composes nested chips through real Copy/Paste with atomic history and an independent Duplicate", async ({ page }, info) => {
  test.setTimeout(120_000);
  const touch = !!info.project.use.hasTouch;
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  await openFile(page, sourceProject(), touch);
  const trigger = page.locator(".cs-analyze-trigger");
  const dialog = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  const components = dialog.getByRole("combobox", { name: "Component", exact: true });
  // Modifier shortcuts work from focused editor controls as well as the canvas.
  await trigger.focus();
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.press("ControlOrMeta+C");
  await activate(page.getByRole("button", { name: "Home", exact: true }), touch);
  const destination = destinationProject();
  await openFile(page, destination, touch);
  await trigger.focus();
  await page.keyboard.press("ControlOrMeta+V");
  const imported = await exportedProject(page, touch);
  const main = imported.circuits[imported.main]!;
  const input = main.parts.find((p) => p.label === "A")!;
  const chip = main.parts.find((p) => p.label === "Invert")!;
  const light = main.parts.find((p) => p.label === "Y")!;
  expect(main.parts).toHaveLength(4);
  expect(main.wires).toHaveLength(2);
  expect(imported.circuits.inverter).toEqual(destination.circuits.inverter);
  expect(Object.values(imported.circuits).map((c) => c.name).sort()).toEqual(["Inverter from NAND", "Local chip to keep", "Main", "NAND core"]);
  expect(chip.props.circuit).not.toBe("inverter");
  const definition = imported.circuits[String(chip.props.circuit)]!;
  const nested = definition.parts.find((p) => p.kind === "chip")!;
  expect(imported.circuits[String(nested.props.circuit)]!.name).toBe("NAND core");
  expect(main.wires.some((w) => w.from.part === input.id && w.to.part === chip.id && w.to.pin === "i")).toBe(true);
  expect(main.wires.some((w) => w.from.part === chip.id && w.from.pin === "o" && w.to.part === light.id)).toBe(true);

  await openCircuitNavigator(page, touch);
  await components.selectOption(light.id);
  await expect(dialog.getByLabel("Y Input value", { exact: true })).toHaveText("1");
  await components.selectOption(input.id);
  await activate(dialog.getByRole("button", { name: "Toggle A · 0", exact: true }), touch);
  await components.selectOption(light.id);
  await expect(dialog.getByLabel("Y Input value", { exact: true })).toHaveText("0");
  const undo = dialog.getByRole("button", { name: "Undo", exact: true });
  const redo = dialog.getByRole("button", { name: "Redo", exact: true });
  await expect(undo).toBeEnabled();
  await activate(undo, touch);
  await expect(undo).toBeDisabled();
  await expect(components.locator("option")).toHaveCount(1);
  await activate(dialog.getByRole("button", { name: "Back to circuit", exact: true }), touch);
  const undone = await exportedProject(page, touch);
  expect(undone.circuits).toEqual(destination.circuits);
  await openCircuitNavigator(page, touch);
  await expect(redo).toBeEnabled();
  await activate(redo, touch);
  await expect(redo).toBeDisabled();
  await components.selectOption(light.id);
  // Undo removed the source node: Redo restores the document with a fresh input value.
  await expect(dialog.getByLabel("Y Input value", { exact: true })).toHaveText("1");
  await activate(dialog.getByRole("button", { name: "Back to circuit", exact: true }), touch);
  expect((await exportedProject(page, touch)).circuits).toEqual(imported.circuits);

  // Copy A, independently duplicate Y, then Paste must still produce A.
  await openCircuitNavigator(page, touch);
  await components.selectOption(input.id);
  await activate(dialog.getByRole("button", { name: "Back to circuit", exact: true }), touch);
  await page.keyboard.press("ControlOrMeta+C");
  await openCircuitNavigator(page, touch);
  await components.selectOption(light.id);
  await activate(dialog.getByRole("button", { name: "Back to circuit", exact: true }), touch);
  await page.keyboard.press("ControlOrMeta+D");
  await page.keyboard.press("ControlOrMeta+V");
  const duplicated = await exportedProject(page, touch);
  expect(duplicated.circuits[duplicated.main]!.parts.slice(-2).map((p) => p.kind)).toEqual(["led", "switch"]);
  expect(Object.keys(duplicated.circuits)).toEqual(Object.keys(imported.circuits));
  await page.keyboard.press("ControlOrMeta+Z");
  await page.keyboard.press("ControlOrMeta+Z");
  expect((await exportedProject(page, touch)).circuits).toEqual(imported.circuits);
  await activate(page.getByRole("button", { name: "Zoom to fit", exact: true }), touch);
  await openCircuitNavigator(page, touch);
  await components.selectOption(chip.id);
  await activate(dialog.getByRole("button", { name: "Back to circuit", exact: true }), touch);
  await expect(page.locator(`.canvas [data-part="${chip.id}"] [data-chip-caption]`)).toHaveText("INVE");
  // Missing-glyph definitions stay legible, including when their narrow body rotates.
  for (let rotation = 0; rotation < 4; rotation++) {
    await readableChipCaption(page, chip.id);
    await page.keyboard.press("r");
  }
  await readableChipCaption(page, chip.id);
  expect((await exportedProject(page, touch)).circuits).toEqual(imported.circuits);
  await expect(page.getByText("Copied 1", { exact: true })).toBeHidden();
  await evidence(page, info);
  const ax = await new AxeBuilder({ page }).include(".editor").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  await info.attach("clipboard-accessibility", { body: JSON.stringify(ax.violations, null, 2), contentType: "application/json" });
  expect(ax.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
  expect(errors).toEqual([]);
});
