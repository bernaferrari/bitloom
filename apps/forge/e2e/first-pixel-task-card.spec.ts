import { openProjectOptions, closeProjectOptions } from "./project-options";
import { copyFile, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { FIRST_PIXEL_IDS as ids } from "../src/game/firstPixel";
import { firstPixelText } from "../src/game/firstPixelCopy";
import { LOCALES } from "../src/i18n";

async function center(locator: Locator) {
  await expect(locator).toBeInViewport({ ratio: 1 });
  const box = await locator.boundingBox();
  return { x: box!.x + box!.width / 2, y: box!.y + box!.height / 2 };
}
async function unobstructed(locator: Locator) {
  await expect.poll(() => locator.evaluate((element) => {
    const box = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
  })).toBe(true);
}
async function connectLight(page: Page, touch: boolean) {
  const from = await center(page.locator(`.canvas [data-part-of="${ids.signal}"][data-pin="o"]`));
  const to = await center(page.locator(`.canvas [data-part-of="${ids.light}"][data-pin="i"]`));
  if (touch) {
    const session = await page.context().newCDPSession(page);
    await session.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ ...from, id: 1 }] });
    for (let step = 1; step <= 12; step++) {
      const t = step / 12;
      await session.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t, id: 1 }] });
    }
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await session.detach();
  } else {
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: 12 });
    await page.mouse.up();
  }
}
async function evidence(page: Page, info: TestInfo, name: string) {
  const screenshot = info.outputPath(`${name}.png`);
  await page.screenshot({ path: screenshot });
  await info.attach(name, { path: screenshot, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(screenshot, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
}

test("a compact first task keeps its instruction and real ports visible through success and repair", async ({ page }, info) => {
  const touch = !!info.project.use.hasTouch;
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  await page.getByRole("button", { name: "Build your first pixel", exact: true }).click();
  const panel = page.getByRole("region", { name: "First pixel", exact: true });
  // The same editor exposes essentials first; secondary tools stay reachable deliberately.
  const toolbar = page.locator(".cs-pro-toolbar");
  await expect(page.locator('.canvas [data-part]')).toHaveCount(2);
  const light = page.locator(`.canvas [data-part="${ids.light}"] [data-light-state]`);
  await expect(light).toHaveAttribute("data-light-state", "unknown");
  await expect(light).toHaveText("X");
  await expect(toolbar.getByRole("button", { name: "Wire", exact: true })).toBeVisible();
  await expect(toolbar.getByRole("button", { name: "Hand", exact: true })).toHaveCount(0);
  await expect(toolbar.getByRole("button", { name: "Add part", exact: true })).toHaveCount(0);
  await expect(page.locator(".topbar .cs-analyze-trigger, .topbar .cs-signal-toggle")).toHaveCount(0);
  await expect(page.locator(".cs-view-trigger")).toBeVisible();
  const tools = page.getByRole("button", { name: "Tools", exact: true });
  await tools.click();
  const toolPanel = page.getByRole("dialog", { name: "Tools", exact: true });
  await expect(toolPanel.getByRole("button", { name: "Add part", exact: true })).toBeVisible();
  await expect(toolPanel.getByRole("radio", { name: "On selection", exact: true })).toBeVisible();
  await expect(toolPanel.getByRole("radio", { name: "All signals", exact: true })).toBeVisible();
  await expect(toolPanel.getByRole("button", { name: "Verilog", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toolPanel).toHaveCount(0);
  await expect(tools).toBeFocused();
  await tools.click();
  await toolPanel.getByRole("button", { name: "Verilog", exact: true }).click();
  const analysis = page.getByRole("region", { name: "Verilog", exact: true });
  await expect(analysis.locator("pre")).toContainText("module");
  await analysis.getByRole("button", { name: "Close analysis", exact: true }).click();
  await expect(analysis).toHaveCount(0);
  await expect(tools).toBeFocused();
  const instruction = panel.getByRole("status");
  const connect = panel.getByRole("button", { name: "Connect ports", exact: true });
  const details = panel.locator(".cs-first-pixel-details");
  const toggle = panel.locator(".cs-first-pixel-details-toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  if (touch) {
    await expect(details).toBeHidden();
    await expect(instruction).toHaveText("Connect SIGNAL to LIGHT, then turn SIGNAL on.");
    await expect(connect).toBeInViewport({ ratio: 1 });
    const initial = await panel.boundingBox();
    expect(initial!.height).toBeLessThanOrEqual(260);
  }
  await toggle.click();
  await expect(details).toBeVisible();
  const expanded = await panel.boundingBox();
  await toggle.click();
  await expect(details).toBeHidden();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
  const compact = await panel.boundingBox();
  expect(compact!.height).toBeLessThan(expanded!.height - 40);
  const layout = info.outputPath("task-card-layout.json");
  await writeFile(layout, JSON.stringify({ expanded, compact }, null, 2));
  await info.attach("task-card-layout", { path: layout, contentType: "application/json" });
  await expect(panel.getByRole("group", { name: "Connect output SIGNAL to input LIGHT", exact: true })).toBeVisible();
  for (const control of [connect, toggle]) {
    const bounds = await control.boundingBox();
    expect(bounds!.height).toBeGreaterThanOrEqual(48);
    expect(bounds!.width).toBeGreaterThanOrEqual(48);
    await expect(control).toBeInViewport({ ratio: 1 });
  }
  await evidence(page, info, "first-pixel-task-card");
  await connectLight(page, touch);
  await expect(light).toHaveAttribute("data-light-state", "low");
  await expect(light).toHaveText("0");
  await expect(instruction).toHaveText("Turn SIGNAL on. LIGHT shows the 1 it receives.");
  const source = page.locator(`.canvas [data-part="${ids.signal}"] .interactive`);
  if (touch) await source.tap();
  else await source.click();
  await expect(light).toHaveAttribute("data-light-state", "high");
  await expect(light).toHaveText("1");
  await expect(panel).toHaveAttribute("data-first-pixel-stage", "extend");
  await expect(page.locator('.canvas [data-part]')).toHaveCount(2);
  await panel.getByRole("button", { name: "Continue · add a screen", exact: true }).click();
  await expect(panel).toHaveAttribute("data-first-pixel-stage", "branch");
  await expect(page.locator('.canvas [data-part]')).toHaveCount(6);
  await expect(page.locator(".cs-pro-workspace-panels[data-open='true']")).toHaveCount(0);
  await evidence(page, info, "first-pixel-screen-introduced");
  await expect(panel.getByRole("group", { name: "Connect output SIGNAL to input PIXELS · C", exact: true })).toBeVisible();
  await unobstructed(connect);
  await connect.click();
  const dialog = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  const components = dialog.getByRole("combobox", { name: "Component", exact: true });
  await components.selectOption(ids.signal);
  await dialog.getByRole("button", { name: "Start wire at SIGNAL Output", exact: true }).click();
  await components.selectOption(ids.screen);
  await dialog.getByRole("button", { name: "Connect to PIXELS C", exact: true }).click();
  await components.selectOption(ids.write);
  await dialog.getByRole("button", { name: "Pulse WRITE · 0", exact: true }).click();
  await dialog.getByRole("button", { name: "Back to circuit", exact: true }).click();
  await expect(panel).toHaveAttribute("data-first-pixel-stage", "complete");
  await expect(panel.getByRole("img", { name: "1 pixel stored", exact: true })).toBeVisible();
  await expect(panel.getByRole("button", { name: "Make a picture", exact: true })).toBeInViewport({ ratio: 1 });
  await expect(details).toBeHidden();
  await unobstructed(connect);
  await connect.click();
  await components.selectOption(ids.screen);
  await dialog.getByRole("button", { name: "Disconnect PIXELS Y", exact: true }).click();
  await dialog.getByRole("button", { name: "Back to circuit", exact: true }).click();
  await expect(panel.getByRole("button", { name: "Inspect PIXELS connections", exact: true })).toBeInViewport({ ratio: 1 });
  await expect(panel.getByRole("heading")).toHaveText("You made a pixel.");
  await expect(panel.locator(".cs-first-pixel-eyebrow")).toHaveText("Discovery 3 of 3");
  await expect(details).toBeHidden();
  await evidence(page, info, "first-pixel-task-repair");
  const result = await new AxeBuilder({ page }).include(".editor").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(result.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
  expect(errors).toEqual([]);
});

test("localized compact instructions and controls wrap without clipping on a narrow screen", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  await page.getByRole("button", { name: "Build your first pixel", exact: true }).click();
  const panel = page.locator(".cs-first-pixel");
  const measurements = [];
  for (const { id: locale } of LOCALES) {
    await openProjectOptions(page);
    await page.locator(".topbar .locale-picker select").selectOption(locale);
    await closeProjectOptions(page);
    await expect(panel).toHaveAccessibleName(firstPixelText(locale, "region"));
    await expect(panel.getByRole("status")).toHaveText(firstPixelText(locale, "lightInstruction"));
    await expect(panel.locator(".cs-first-pixel-details-toggle")).toHaveAttribute("aria-expanded", "false");
    const connect = panel.getByRole("button", { name: firstPixelText(locale, "keyboard"), exact: true });
    await expect(connect).toBeInViewport({ ratio: 1 });
    const bounds = await connect.boundingBox();
    expect(bounds!.height).toBeGreaterThanOrEqual(48);
    expect(await panel.evaluate((element) => [element, ...element.querySelectorAll(".cs-first-pixel-instruction, .cs-first-pixel-connection, .cs-first-pixel-actions")].every((node) => node.scrollWidth <= node.clientWidth))).toBe(true);
    measurements.push({ locale, card: await panel.boundingBox(), connect: bounds });
    await evidence(page, info, `first-pixel-task-card-${locale}-narrow`);
  }
  const path = info.outputPath("localized-task-card-layout.json");
  await writeFile(path, JSON.stringify(measurements, null, 2));
  await info.attach("localized-task-card-layout", { path, contentType: "application/json" });
  expect(errors).toEqual([]);
});
