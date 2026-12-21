import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { openAnalyze, openCircuitNavigator } from "./editor-controls";
import { openInspectorDetails } from "./inspector-details";

async function activate(target: Locator, touch: boolean) {
  if (touch) await target.tap(); else await target.click();
}
async function catalog(page: Page, touch: boolean) {
  const view = page.locator(".cs-view-trigger");
  if (touch) await view.tap(); else { await view.focus(); await view.press("Enter"); }
  const action = page.locator(".cs-pro-panels-toggle");
  if (touch) await action.tap(); else await action.press("Enter");
  await expect(page.locator(".cs-pro-parts-panel")).toBeVisible();
}
async function evidence(page: Page, info: TestInfo, name: string) {
  const path = info.outputPath(`${name}.png`);
  await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
}
async function accessible(page: Page) {
  const result = await new AxeBuilder({ page }).include(".editor").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(result.violations).toEqual([]);
}
async function clearInspectedObject(page: Page, target: Locator, ownPins?: string) {
  const panel = page.locator(".cs-pro-workspace-panels");
  const overlaps = (a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  await expect.poll(async () => {
    const card = await panel.boundingBox();
    const object = await target.boundingBox();
    return !!card && !!object && !overlaps(card, object);
  }).toBe(true);
  const card = (await panel.boundingBox())!;
  if (ownPins) {
    const labels = page.locator(`[data-signal-pin^="${ownPins}:"]:visible`);
    await expect(labels).toHaveCount(3);
    for (const label of await labels.all()) expect(overlaps(card, (await label.boundingBox())!)).toBe(false);
  }
  const header = (await panel.locator(".cs-pro-panel-header").boundingBox())!;
  const contents = (await panel.locator('.cs-pro-properties-panel:not([hidden]) .insp').boundingBox())!;
  expect(card.height).toBeLessThanOrEqual(header.height + contents.height + 4);
}

test("keeps the circuit spacious while adding, inspecting and opening explicit circuit details", async ({ page }, info) => {
  const touch = !!info.project.use.hasTouch;
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  await activate(page.getByRole("button", { name: "New circuit", exact: true }), touch);
  const stage = page.locator(".stage");
  const panel = page.locator(".cs-pro-workspace-panels");
  const parts = page.locator(".cs-pro-parts-panel");
  const properties = page.locator(".cs-pro-properties-panel[data-contextual-inspector]");
  const welcome = page.getByRole("region", { name: "Start with one part", exact: true });
  await expect(welcome).toBeVisible();
  await expect(panel).toBeHidden();
  const initialWidth = (await stage.boundingBox())!.width;
  expect(initialWidth).toBe(info.project.use.viewport!.width);
  await expect(page.locator(".scene3d-gl canvas")).toHaveCount(0);
  await evidence(page, info, "contextual-panels-blank");

  await openAnalyze(page, touch);
  await activate(page.getByRole("button", { name: "Circuit details", exact: true }), touch);
  const details = page.locator("[data-circuit-details]");
  await expect(details).toBeVisible();
  await expect(parts).toBeHidden();
  await expect(properties).toBeHidden();
  await expect(details.locator(".cs-circuit-stats")).not.toHaveAttribute("open", "");
  await activate(details.locator(".cs-circuit-stats > summary"), touch);
  await expect(details.locator(".cs-circuit-stats")).toContainText("Transistors");
  await accessible(page);
  await activate(details.getByRole("button", { name: "Save as chip", exact: true }), touch);
  const dialog = page.getByRole("dialog", { name: "Save as chip", exact: true });
  await expect(dialog).toBeVisible();
  await activate(dialog.getByRole("button", { name: "Cancel", exact: true }), touch);
  await activate(panel.getByRole("button", { name: "Close panel", exact: true }), touch);
  await expect(panel).toBeHidden();
  expect((await stage.boundingBox())!.width).toBe(initialWidth);

  await activate(welcome.getByRole("button", { name: "Try an AND circuit", exact: true }), touch);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(4);
  await expect(panel).toBeHidden();
  await activate(page.locator(".canvas .kind-and .cv-lift"), touch);
  await expect(properties).toBeVisible();
  await expect(parts).toBeHidden();
  await expect(properties.locator(".cs-component-settings")).not.toHaveAttribute("open", "");
  await expect(page.locator(".right-panel:visible")).toHaveCount(1);
  const selectedId = await page.locator(".canvas .kind-and").getAttribute("data-part");
  await expect(page.locator(".editor")).toHaveAttribute("data-inspected-parts", selectedId!);
  const transform = await page.locator(".cv-top > g").first().getAttribute("transform");
  expect((await stage.boundingBox())!.width).toBe(initialWidth);
  const bounds = (await panel.boundingBox())!;
  const canvas = (await stage.boundingBox())!;
  expect(bounds.x).toBeGreaterThanOrEqual(canvas.x);
  expect(bounds.y).toBeGreaterThanOrEqual(canvas.y);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(canvas.x + canvas.width);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(canvas.y + canvas.height);
  await clearInspectedObject(page, page.locator(".canvas .kind-and .cv-lift"), selectedId!);
  await evidence(page, info, "contextual-panels-selected");
  await accessible(page);

  await catalog(page, touch);
  const search = parts.getByRole("searchbox", { name: "Search parts…", exact: true });
  if (!touch) await expect(search).toBeFocused();
  await search.fill("nand");
  await activate(panel.locator('.cs-pro-panel-tabs').getByRole("tab", { name: "Inspect", exact: true }), touch);
  await expect(parts).toBeHidden();
  await expect(properties).toBeVisible();
  await activate(panel.locator('.cs-pro-panel-tabs').getByRole("tab", { name: "Parts", exact: true }), touch);
  await expect(search).toHaveValue("nand");
  await expect(properties).toBeHidden();
  await accessible(page);
  expect((await stage.boundingBox())!.width).toBe(initialWidth);
  expect(await page.locator(".cv-top > g").first().getAttribute("transform")).toBe(transform);
  await search.press("Enter");
  await expect(parts).toBeHidden();
  await expect(panel).toBeHidden();
  await expect(page.locator(".cs-placement-actions")).toBeFocused();
  await expect(page.locator(".cs-placement-actions")).toContainText("NAND");
  await expect(page.locator(".canvas [data-part]")).toHaveCount(4);
  await page.keyboard.press("Escape");
  await expect(page.locator(".cs-placement-actions")).toHaveCount(0);
  await expect(properties).toBeVisible();
  await activate(panel.getByRole("button", { name: "Close panel", exact: true }), touch);
  await expect(panel).toBeHidden();
  await expect(page.locator(".cs-view-trigger")).toBeFocused();
  await expect(page.locator(".canvas [data-part]")).toHaveCount(4);
  const switchId = await page.locator(".canvas .kind-switch").first().getAttribute("data-part");
  const sourcePin = (await page.locator(`.canvas [data-part-of="${switchId}"][data-pin="o"]`).boundingBox())!;
  const targetPin = (await page.locator(`.canvas [data-part-of="${selectedId}"][data-pin="i0"]`).boundingBox())!;
  const wirePoint = { x: (sourcePin.x + sourcePin.width / 2 + targetPin.x + targetPin.width / 2) / 2, y: sourcePin.y + sourcePin.height / 2 };
  if (touch) await page.touchscreen.tap(wirePoint.x, wirePoint.y);
  else await page.mouse.click(wirePoint.x, wirePoint.y);
  await expect(properties.locator("h3")).toHaveText("Wire");
  const selectedWire = page.locator(".canvas [data-wire] .wire-hit");
  await clearInspectedObject(page, selectedWire);
  await evidence(page, info, "contextual-panels-wire");

  await openCircuitNavigator(page, touch);
  const navigator = page.getByRole("dialog", { name: "Circuit map", exact: true });
  const component = navigator.getByRole("combobox", { name: "Component", exact: true });
  await component.selectOption(switchId!);
  await component.selectOption(selectedId!);
  await activate(navigator.getByRole("button", { name: "Back to circuit", exact: true }), touch);
  await expect(properties).toBeVisible();
  await clearInspectedObject(page, page.locator(".canvas .kind-and .cv-lift"), selectedId!);
  expect(await page.locator(".cv-top > g").first().getAttribute("transform")).toBe(transform);
  await evidence(page, info, "contextual-panels-navigator");
  await activate(panel.getByRole("button", { name: "Close panel", exact: true }), touch);
  await evidence(page, info, "contextual-panels-focus-canvas");
  await accessible(page);
  expect(errors).toEqual([]);
});

test("automatic Quick Add clears an occupied center with one Undo and unchanged camera", async ({ page }, info) => {
  const touch = !!info.project.use.hasTouch;
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  await activate(page.getByRole("button", { name: "New circuit", exact: true }), touch);
  await activate(page.getByRole("region", { name: "Start with one part", exact: true }).getByRole("button", { name: "Add part", exact: true }), touch);
  const picker = page.getByRole("combobox", { name: "Add a part…", exact: true });
  const options = page.getByRole("listbox", { name: "Parts", exact: true });
  if (!touch) {
    const light = options.getByRole("option", { name: "Light", exact: true });
    const point = (await light.boundingBox())!;
    await page.mouse.move(point.x + point.width / 2, point.y + point.height / 2);
    await expect(light).toHaveAttribute("aria-selected", "true");
  }
  await picker.fill("and");
  const and = options.getByRole("option", { name: "AND", exact: true });
  await expect(and).toHaveAttribute("aria-selected", "true");
  await picker.press("ArrowDown");
  await expect(options.getByRole("option", { name: "NAND", exact: true })).toHaveAttribute("aria-selected", "true");
  await picker.press("ArrowUp");
  await expect(and).toHaveAttribute("aria-selected", "true");
  await picker.press("Enter");
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);
  await expect(page.locator(".canvas .kind-and")).toBeVisible();
  await evidence(page, info, "quick-add-occupied-center");
  const original = await page.locator(".canvas [data-part]").evaluateAll((nodes) => nodes.map((node) => ({ id: node.getAttribute("data-part"), transform: node.getAttribute("transform") })));
  const gate = (await page.locator(".canvas .kind-and .cv-lift").boundingBox())!;
  const stage = (await page.locator(".stage").boundingBox())!;
  const center = { x: stage.x + stage.width / 2, y: stage.y + stage.height / 2 };
  // The first picker deliberately put a gate at the same anchor the toolbar now requests.
  expect(center.x).toBeGreaterThan(gate.x);
  expect(center.x).toBeLessThan(gate.x + gate.width);
  expect(center.y).toBeGreaterThan(gate.y);
  expect(center.y).toBeLessThan(gate.y + gate.height);
  const camera = await page.locator(".cv-top > g").first().getAttribute("transform");
  const commands = page.getByRole("group", { name: "Commands", exact: true });
  await activate(commands.getByRole("button", { name: "Add part", exact: true }), touch);
  await picker.fill("not");
  await expect(options.getByRole("option", { name: "NOT", exact: true })).toHaveAttribute("aria-selected", "true");
  await picker.press("Enter");
  await expect(page.locator(".canvas [data-part]")).toHaveCount(2);
  const added = page.locator(".canvas .kind-not");
  const position = await added.getAttribute("transform");
  const bounds = (await added.locator(".cv-lift").boundingBox())!;
  for (const old of original) {
    const body = page.locator(`.canvas [data-part="${old.id}"]`);
    await expect(body).toHaveAttribute("transform", old.transform!);
    const oldBounds = (await body.locator(".cv-lift").boundingBox())!;
    const overlap = bounds.x < oldBounds.x + oldBounds.width && bounds.x + bounds.width > oldBounds.x && bounds.y < oldBounds.y + oldBounds.height && bounds.y + bounds.height > oldBounds.y;
    expect(overlap).toBe(false);
  }
  expect(await page.locator(".cv-top > g").first().getAttribute("transform")).toBe(camera);
  await activate(commands.getByRole("button", { name: "Undo", exact: true }), touch);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);
  await expect(added).toHaveCount(0);
  await activate(commands.getByRole("button", { name: "Redo", exact: true }), touch);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(2);
  await expect(added).toHaveAttribute("transform", position!);
  expect(await page.locator(".cv-top > g").first().getAttribute("transform")).toBe(camera);
  await evidence(page, info, "quick-add-clearance");
  await accessible(page);
  expect(errors).toEqual([]);
});

test("keeps one scroll owner and a reachable Close control through long Inspector content", async ({ page }, info) => {
  const touch = !!info.project.use.hasTouch;
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  await activate(page.getByRole("button", { name: "New circuit", exact: true }), touch);
  await activate(page.getByRole("button", { name: "Try an AND circuit", exact: true }), touch);
  await activate(page.locator(".canvas .kind-and .cv-lift"), touch);
  const panel = page.locator(".cs-pro-workspace-panels");
  const properties = page.locator(".cs-pro-properties-panel[data-contextual-inspector]");
  const camera = await page.locator(".cv-top > g").first().getAttribute("transform");
  await openInspectorDetails(page, "trace", touch);
  await expect(properties.locator(".cs-inspector-neighbor")).toHaveCount(3);
  await openInspectorDetails(page, "settings", touch);
  const settings = properties.locator(".cs-component-settings");
  await expect.poll(() => panel.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
  expect(await panel.evaluate((element) => getComputedStyle(element).overflowY)).toBe("auto");
  expect(await panel.locator(".cs-inspector-stack").evaluate((element) => getComputedStyle(element).overflowY)).toBe("visible");
  // Follow real form focus to the final setting; the browser must scroll the outer card.
  await settings.locator(":scope > summary").focus();
  const remove = settings.getByRole("button", { name: "Delete", exact: true });
  for (let tab = 0; tab < 12 && !await remove.evaluate((element) => element === document.activeElement); tab++)
    await page.keyboard.press("Tab");
  await expect(remove).toBeFocused();
  await expect.poll(() => panel.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  const card = (await panel.boundingBox())!;
  const header = (await panel.locator(".cs-pro-panel-header").boundingBox())!;
  const bottomControl = (await remove.boundingBox())!;
  expect(header.y).toBeGreaterThanOrEqual(card.y);
  expect(header.y).toBeLessThanOrEqual(card.y + 2);
  expect(bottomControl.y).toBeGreaterThanOrEqual(header.y + header.height);
  expect(bottomControl.y + bottomControl.height).toBeLessThanOrEqual(card.y + card.height);
  expect(await page.locator(".cv-top > g").first().getAttribute("transform")).toBe(camera);
  await evidence(page, info, "inspector-long-content");
  await accessible(page);
  await activate(panel.getByRole("button", { name: "Close panel", exact: true }), touch);
  await expect(panel).toBeHidden();
  await expect(page.locator(".canvas [data-part]")).toHaveCount(4);
  expect(await page.locator(".cv-top > g").first().getAttribute("transform")).toBe(camera);
  expect(errors).toEqual([]);
});
