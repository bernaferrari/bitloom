import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page, type TestInfo } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { EXAMPLES } from "../src/game/examples";
import { LOCALES, translate } from "../src/i18n";
import type { Project } from "../src/model/types";
import { cameraAction, openAnalyze, openCamera, openCircuitNavigator, selectView } from "./editor-controls";
import { closeProjectOptions, openProjectOptions } from "./project-options";

async function observed(page: Page) {
  return page.evaluate(async () => {
    const url = performance.getEntriesByType("resource").map((entry) => entry.name).find((name) => /\/src\/state\/editor\.ts(?:\?|$)/.test(name))!;
    const { editor } = await import(url);
    const s = editor.get();
    return { project: s.project as Project, past: s.past.length as number, future: s.future.length as number };
  });
}
async function settle(page: Page) {
  await expect.poll(() => page.evaluate(() => (window as unknown as { __forge3d: { pose(): { anim: boolean } } }).__forge3d.pose().anim)).toBe(false);
}
async function capture(page: Page, info: TestInfo, name: string) {
  const path = info.outputPath(`${name}.png`);
  await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
}
async function unobscured(page: Page, selector: string) {
  return page.locator(selector).evaluate((element) => {
    const r = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  });
}

for (const mode of ["Schematic", "2.5D", "3D"] as const)
  test(`${mode}: quiet chrome keeps real construction, analysis and camera recovery reachable`, async ({ page }, info) => {
    test.setTimeout(150_000);
    const touch = !!info.project.use.hasTouch;
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
    await page.goto("/");
    const fixture = EXAMPLES.find((example) => example.id === "half-adder")!.build();
    fixture.name = "A quiet workbench";
    fixture.circuits[fixture.main]!.parts.push({ id: "lesson-clock", kind: "clock", x: 0, y: 20, rot: 0, props: {} });
    const chooser = page.waitForEvent("filechooser");
    await page.getByRole("button", { name: "Open file", exact: true }).click();
    await (await chooser).setFiles({ name: "quiet.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
    await expect(page.getByRole("textbox", { name: "Circuit name", exact: true })).toHaveValue(fixture.name);
    await selectView(page, mode, touch);
    const spatial = mode !== "Schematic";
    if (spatial) { await cameraAction(page, "Fit circuit", touch); await settle(page); }
    else await page.getByRole("button", { name: "Zoom to fit", exact: true }).click();
    await expect(page.locator(".forge-bottom")).toHaveCount(0);
    await expect(page.locator(".scene-hud, .v3-hint-idle, .v3-hint-selected")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "3D", exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Signals · On selection", exact: true })).toBeVisible();
    const tools = page.locator(".cs-pro-toolbar");
    await expect(tools.getByRole("button", { name: "Add part", exact: true })).toBeVisible();
    if (spatial) await expect(tools.getByRole("button", { name: "Wire", exact: true })).toHaveCount(0);
    else await expect(tools.getByRole("button", { name: "Wire", exact: true })).toHaveText("Wire");
    const run = page.locator(".sim-controls button");
    if (await run.getAttribute("aria-label") === "Pause") await run.click();
    await expect(run).toHaveAccessibleName("Run");
    await run.click(); await expect(run).toHaveAccessibleName("Pause");
    await run.click(); await expect(run).toHaveAccessibleName("Run");

    const before = await observed(page);
    await tools.getByRole("button", { name: "Add part", exact: true }).click();
    if (spatial) {
      const catalog = page.locator(".cs-part-catalog");
      await catalog.getByRole("searchbox").fill("not");
      await catalog.getByRole("button", { name: "NOT", exact: true }).click();
      await expect(page.locator(".cs-placement-actions")).toBeVisible();
      const at = await page.evaluate(() => (window as unknown as { __forge3d: { screenOf(x: number, y: number, h: number): { x: number; y: number } } }).__forge3d.screenOf(6, 18, .03));
      if (touch) await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
    } else {
      const picker = page.locator(".cs-part-quick");
      await picker.getByRole("combobox").fill("not");
      await picker.getByRole("option", { name: "NOT", exact: true }).click();
    }
    await expect.poll(async () => (await observed(page)).project.circuits[fixture.main]!.parts.length).toBe(8);
    await tools.getByRole("button", { name: "Undo", exact: true }).click();
    expect((await observed(page)).project).toEqual(before.project);
    await tools.getByRole("button", { name: "Redo", exact: true }).click();
    await expect.poll(async () => (await observed(page)).project.circuits[fixture.main]!.parts.length).toBe(8);

    await openAnalyze(page, touch);
    await page.getByRole("button", { name: "Verilog", exact: true }).click();
    const analysis = page.getByRole("region", { name: "Verilog", exact: true });
    await expect(analysis.locator("pre")).toContainText("module");
    await expect(analysis.locator(".bottom-tabs")).toHaveCount(0);
    await analysis.getByRole("button", { name: "Close analysis", exact: true }).click();
    await expect(analysis).toHaveCount(0);
    await expect(page.locator(".cs-analyze-trigger")).toBeFocused();

    const gate = fixture.circuits[fixture.main]!.parts.find((part) => part.kind === "xor")!;
    await openCircuitNavigator(page, touch);
    const navigator = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
    await navigator.getByRole("combobox", { name: "Component", exact: true }).selectOption(gate.id);
    await navigator.getByRole("button", { name: "Back to circuit", exact: true }).click();
    await expect(page.locator(".cs-inspector-stack")).toBeVisible();
    if (spatial) {
      await cameraAction(page, "Fit circuit", touch); await settle(page);
      expect(await unobscured(page, '.cs-camera-dock button[aria-label="Fit circuit"]')).toBe(true);
      await openCamera(page, touch);
      await expect(page.getByRole("button", { name: "Fit selection", exact: true })).toBeEnabled();
      await cameraAction(page, "Fit selection", touch); await settle(page);
    }
    await capture(page, info, `chrome-reduced-${mode.toLowerCase()}`);
    const axe = await new AxeBuilder({ page }).include(".topbar").include(".cs-pro-toolbar").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(axe.violations.map(({ id }) => id)).toEqual([]);

    await page.setViewportSize({ width: 320, height: 844 });
    const stable = await observed(page), bounds = [];
    for (const { id: locale } of LOCALES) {
      await openProjectOptions(page);
      await page.locator(".topbar .locale-picker select").selectOption(locale);
      await closeProjectOptions(page);
      const header = await page.locator(".topbar").boundingBox();
      expect(header!.height).toBeLessThanOrEqual(101);
      const headerControls = await page.locator(".topbar").evaluate((bar) => [...bar.querySelectorAll("button")].filter((button) => button.offsetParent !== null).map((button) => { const r = button.getBoundingClientRect(); return { label: button.getAttribute("aria-label"), x: r.x, right: r.right, height: r.height }; }));
      for (const control of headerControls) { expect(control.x, `${locale}: ${control.label}`).toBeGreaterThanOrEqual(0); expect(control.right, `${locale}: ${control.label}`).toBeLessThanOrEqual(320); }
      const labelAudit = await new AxeBuilder({ page }).include(".topbar").withRules(["label-content-name-mismatch"]).analyze();
      expect(labelAudit.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target, html }) => ({ target, html })) })), `${locale}: disclosure labels`).toEqual([]);
      await page.locator(".cs-view-trigger").click();
      const choices = page.locator(".cs-chrome-panel");
      const box = (await choices.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(11); expect(box.x + box.width).toBeLessThanOrEqual(309);
      await selectView(page, translate(locale, mode === "Schematic" ? "view.2d" : mode === "2.5D" ? "view.iso" : "view.3d"), touch);
      if (spatial) {
        const dock = (await page.locator(".cs-3d-construction-dock").boundingBox())!;
        expect(dock.x).toBeGreaterThanOrEqual(11); expect(dock.x + dock.width).toBeLessThanOrEqual(309);
        const inspector = page.locator(".cs-pro-workspace-panels");
        if (await inspector.isVisible()) {
          const r = (await inspector.boundingBox())!;
          expect(r.x < dock.x + dock.width && r.x + r.width > dock.x && r.y < dock.y + dock.height && r.y + r.height > dock.y, `${locale}: Inspector and construction dock`).toBe(false);
        }
        await settle(page); await openCamera(page, touch);
        const panel = page.locator(".cs-camera-dock .cs-chrome-panel"), rect = (await panel.boundingBox())!;
        expect(rect.y).toBeGreaterThanOrEqual(11); expect(rect.y + rect.height).toBeLessThanOrEqual(833);
        const reset = panel.locator(".cs-chrome-option").last();
        expect(await reset.evaluate((button) => { const r = button.getBoundingClientRect(); return button.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); })).toBe(true);
        bounds.push({ locale, camera: rect });
        await page.keyboard.press("Escape");
        await expect(page.locator(".cs-camera-trigger")).toBeFocused();
      }
    }
    expect(await observed(page)).toEqual(stable);
    await info.attach("localized-chrome-320-bounds", { body: JSON.stringify(bounds, null, 2), contentType: "application/json" });
    await capture(page, info, `chrome-camera-320-${mode.toLowerCase()}`);
    expect(errors).toEqual([]);
  });

async function expectSceneBehindInspectorToBePainted(page: Page) {
  // The GPU canvas is opaque: an unobstructed screenshot pixel must agree with
  // its framebuffer. This catches the mirrored occlusion from nested scrolling
  // layers, which is invisible to DOM bounds and WebGL-only screenshots.
  const screenshot = `data:image/png;base64,${(await page.screenshot()).toString("base64")}`;
  const samples = await page.evaluate(async (source) => {
    const image = new Image(); image.src = source; await image.decode();
    const snapshot = document.createElement("canvas"); snapshot.width = image.width; snapshot.height = image.height;
    const snapshotContext = snapshot.getContext("2d")!; snapshotContext.drawImage(image, 0, 0);
    const canvas = document.querySelector<HTMLCanvasElement>(".scene3d-gl canvas")!;
    const bounds = canvas.getBoundingClientRect();
    const points = [".cs-inspector-stack", ".cs-pro-panel-header"].flatMap((region) => {
      const inspector = document.querySelector(region)!.getBoundingClientRect();
      const mirroredTop = bounds.top + bounds.bottom - inspector.bottom;
      return [.25, .5, .75].map((fraction) => ({ region, x: inspector.left + inspector.width * fraction, y: mirroredTop + inspector.height / 2 }));
    });
    return await new Promise<{ region: string; x: number; y: number; canvasVisible: boolean; actual: number[]; expected: number[] }[]>((resolve) => requestAnimationFrame(() => {
      const gl = canvas.getContext("webgl2")!;
      resolve(points.map(({ region, x, y }) => {
        const expected = new Uint8Array(4);
        gl.readPixels(Math.floor((x - bounds.left) * canvas.width / bounds.width), Math.floor(canvas.height - (y - bounds.top) * canvas.height / bounds.height), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, expected);
        return { region, x, y, canvasVisible: document.elementFromPoint(x, y) === canvas, actual: [...snapshotContext.getImageData(Math.floor(x * image.width / innerWidth), Math.floor(y * image.height / innerHeight), 1, 1).data], expected: [...expected] };
      }));
    }));
  }, screenshot);
  for (const region of [".cs-inspector-stack", ".cs-pro-panel-header"])
    expect(samples.some((sample) => sample.region === region && sample.canvasVisible), `${region}: exposed scene probes`).toBe(true);
  for (const sample of samples.filter(({ canvasVisible }) => canvasVisible)) {
    expect(sample.expected[3], `opaque framebuffer at ${sample.x},${sample.y}`).toBe(255);
    expect(Math.max(...sample.actual.slice(0, 3).map((channel, index) => Math.abs(channel - sample.expected[index]!))), JSON.stringify(sample)).toBeLessThanOrEqual(6);
  }
}

test("GPU: touch Inspector leaves the complete spatial scene visible", async ({ page }, info) => {
  test.skip(!info.project.use.hasTouch, "touch compositor regression");
  test.setTimeout(150_000);
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  await page.getByRole("button", { name: "Open GPU: XOR shader", exact: true }).tap();
  await page.getByRole("button", { name: "Pause", exact: true }).tap();
  for (const view of ["2.5D", "3D"] as const) {
    await selectView(page, view, true);
    await cameraAction(page, "Fit circuit", true);
    await openCircuitNavigator(page, true);
    const navigator = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
    const component = navigator.getByRole("combobox", { name: "Component", exact: true });
    const compute = await component.locator("option").evaluateAll((options) => options.find((option) => option.textContent?.includes("Compute colour"))!.value);
    await component.selectOption(compute);
    await navigator.getByRole("button", { name: "Back to circuit", exact: true }).tap();
    await expect(page.locator(".cs-inspector-stack")).toBeVisible();
    const stableFrames = await page.evaluate(async () => {
      let last = "", stable = 0;
      for (let frame = 0; frame < 180; frame++) {
        await new Promise(requestAnimationFrame);
        const current = document.querySelector(".editor")?.getAttribute("data-selection-bounds") ?? "";
        stable = current && current === last ? stable + 1 : 0; last = current;
        if (stable >= 12) break;
      }
      return stable;
    });
    expect(stableFrames, "selected renderer bounds settle through twelve consecutive frames").toBeGreaterThanOrEqual(12);
    await expectSceneBehindInspectorToBePainted(page);
    await capture(page, info, `chrome-gpu-inspector-${view.toLowerCase()}`);
  }
});
