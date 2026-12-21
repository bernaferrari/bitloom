import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import type { Part, Project } from "../src/model/types";
import { openCircuitNavigator } from "./editor-controls";
import { openInspectorDetails } from "./inspector-details";

function part(id: string, kind: string, x: number, y: number, props: Part["props"] = {}): Part { return { id, kind, label: id, x, y, rot: 0, props }; }
function project(parts: Part[]): Project { return { id: "native-inputs", name: "Try a value, see a change", main: "main", updatedAt: 1, circuits: { main: { id: "main", name: "Main", notes: [], parts, wires: [] } } }; }
async function open(page: Page, fixture: Project) {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const chooser = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Open file", exact: true }).click();
  await (await chooser).setFiles({ name: "input-workbench.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
}
async function choose(page: Page, id: string, touch: boolean) {
  await openCircuitNavigator(page, touch);
  const dialog = page.getByRole("dialog", { name: "Circuit map", exact: true });
  await dialog.getByRole("combobox", { name: "Component", exact: true }).selectOption(id);
  await dialog.getByRole("button", { name: "Back to circuit", exact: true }).click();
}
async function observe(page: Page) {
  return page.evaluate(async () => {
    const url = performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor, engine } = await import(url), state = editor.get();
    return { project: JSON.stringify(state.project), wires: state.project.circuits.main.wires.length, width: state.project.circuits.main.parts.find((part: Part) => part.id === "split")?.props.bits,
      n: engine.getInput("n"), wide: engine.getInput("wide"), past: state.past.length, active: state.active, selection: state.selection };
  });
}
async function proof(page: Page, info: TestInfo, name: string) {
  const path = info.outputPath(`${name}.png`); await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images"); await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
}

test("complete input and width drafts preserve live values, wires and Undo on desktop and touch", async ({ page }, info) => {
  const touch = !!info.project.use.hasTouch, errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const fixture = project([part("n", "number", 0, 0, { bits: 8 }), part("split", "split", 12, 0, { bits: 8 }), part("wide", "number", 0, 30, { bits: 32 }), ...Array.from({ length: 8 }, (_, index) => part(`light${index}`, "led", 24, index * 4))]);
  fixture.circuits.main!.wires = [{ id: "bus", from: { part: "n", pin: "o" }, to: { part: "split", pin: "i" } }, ...Array.from({ length: 8 }, (_, index) => ({ id: `w${index}`, from: { part: "split", pin: `b${index}` }, to: { part: `light${index}`, pin: "i" } }))];
  await open(page, fixture); await choose(page, "n", touch);
  const inspector = page.locator('.cs-pro-properties-panel[data-contextual-inspector="true"] .right-panel');
  const input = inspector.getByRole("textbox", { name: "Input value", exact: true });
  const before = await observe(page);
  await input.fill("0xA5"); await input.press("Enter"); expect((await observe(page)).n).toBe(165);
  await input.fill("256"); await input.press("Enter");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(inspector.getByRole("alert")).toHaveText("Use a value from 0 to 255.");
  expect((await observe(page)).n).toBe(165);
  await input.press("Escape"); await expect(input).toHaveValue("165");
  await choose(page, "split", touch); await openInspectorDetails(page, "settings", touch);
  await inspector.getByRole("button", { name: "Custom", exact: true }).click();
  const bits = inspector.getByRole("textbox", { name: "Bits", exact: true });
  await bits.fill("1"); expect(await observe(page)).toMatchObject({ wires: 9, width: 8, past: before.past });
  await bits.fill("16"); await bits.press("Enter");
  expect(await observe(page)).toMatchObject({ wires: 9, width: 16, past: before.past + 1 });
  await openCircuitNavigator(page, touch);
  const navigator = page.getByRole("dialog", { name: "Circuit map", exact: true });
  await navigator.getByRole("button", { name: "Undo", exact: true }).click(); expect(await observe(page)).toMatchObject({ wires: 9, width: 8 });
  await navigator.getByRole("button", { name: "Redo", exact: true }).click(); expect(await observe(page)).toMatchObject({ wires: 9, width: 16 });
  await navigator.getByRole("button", { name: "Back to circuit", exact: true }).click();
  await choose(page, "wide", touch);
  await input.fill("0xFFFF_FFFF"); await input.press("Enter"); expect((await observe(page)).wide).toBe(4294967295);
  const details = inspector.locator(".cs-input-bits");
  if (touch) await details.locator("summary").tap(); else await details.locator("summary").click();
  const high = details.getByRole("button", { name: "Bit 31", exact: true });
  if (touch) await high.tap(); else await high.click();
  expect((await observe(page)).wide).toBe(2147483647);
  for (const button of await details.getByRole("button").all()) {
    const bounds = (await button.boundingBox())!; expect(bounds.width).toBeGreaterThanOrEqual(44); expect(bounds.height).toBeGreaterThanOrEqual(44);
  }
  await page.setViewportSize({ width: 320, height: 852 });
  await expect.poll(() => inspector.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  const violations = (await new AxeBuilder({ page }).include(".editor").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()).violations;
  expect(violations.map(({ id }) => id)).toEqual([]);
  await proof(page, info, "input-bits-320");
  expect(errors).toEqual([]);
});

test("a driven chip input leads to the source of its exact parent occurrence", async ({ page }, info) => {
  const touch = !!info.project.use.hasTouch;
  const fixture = project([part("a", "number", 0, 0, { bits: 4 }), part("b", "number", 0, 10, { bits: 4 }), part("left", "chip", 15, 0, { circuit: "child" }), part("right", "chip", 15, 10, { circuit: "child" })]);
  fixture.circuits.main!.wires = ["left", "right"].map((id, index) => ({ id: `w${id}`, from: { part: index ? "b" : "a", pin: "o" }, to: { part: id, pin: "boundary" } }));
  fixture.circuits.child = { id: "child", name: "Child", isChip: true, notes: [], parts: [part("boundary", "number", 0, 0, { bits: 4 }), part("out", "probe", 12, 0, { bits: 4 })], wires: [{ id: "inside", from: { part: "boundary", pin: "o" }, to: { part: "out", pin: "i" } }] };
  await open(page, fixture); await choose(page, "b", touch);
  const inspector = page.locator('.cs-pro-properties-panel[data-contextual-inspector="true"] .right-panel');
  await inspector.getByRole("textbox", { name: "Input value", exact: true }).fill("10");
  await inspector.getByRole("textbox", { name: "Input value", exact: true }).press("Enter");
  const before = await observe(page);
  await choose(page, "right", touch);
  await inspector.getByRole("button", { name: /Open chip/ }).click();
  await choose(page, "boundary", touch);
  await expect(inspector.getByRole("textbox", { name: "Input value", exact: true })).toHaveCount(0);
  const find = inspector.getByRole("button", { name: "Find source in parent", exact: true });
  if (touch) await find.tap(); else { await find.focus(); await find.press("Enter"); }
  expect(await observe(page)).toMatchObject({ active: "main", selection: ["b"], project: before.project, past: before.past });
  await expect(inspector.getByRole("region", { name: "Value now", exact: true })).toBeFocused();
  await expect(inspector.getByRole("textbox", { name: "Input value", exact: true })).toHaveValue("10");
  await proof(page, info, "input-parent-source");
});
