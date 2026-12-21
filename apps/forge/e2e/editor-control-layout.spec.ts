import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { EXAMPLES } from "../src/game/examples";
import { LOCALES, translate } from "../src/i18n";
import { openAnalyze } from "./editor-controls";
import { closeProjectOptions, openProjectOptions } from "./project-options";

async function activate(target: Locator, touch: boolean) {
  if (touch) await target.tap(); else { await target.focus(); await target.press("Enter"); }
}
async function capture(page: Page, info: TestInfo, name: string) {
  const path = info.outputPath(`${name}.png`);
  await page.screenshot({ path });
  await info.attach(name, { path, contentType: "image/png" });
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images");
  await mkdir(directory, { recursive: true });
  await copyFile(path, resolve(directory, `forge-${name}-${info.project.name.replace("chromium-", "")}.png`));
}
async function horizontalClock(page: Page) {
  const control = page.locator(".sim-controls > button");
  const boxes = await control.evaluate((button) => {
    const rect = (node: Element) => { const r = node.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, width: r.width, height: r.height }; };
    return { button: rect(button), icon: rect(button.querySelector("svg")!), label: rect(button.querySelector('.cs-clock-label > span:not([aria-hidden])')!) };
  });
  expect(boxes.button.height).toBeGreaterThanOrEqual(44);
  expect(boxes.icon.right).toBeLessThanOrEqual(boxes.label.x);
  expect(Math.abs(boxes.icon.y + boxes.icon.height / 2 - boxes.label.y - boxes.label.height / 2)).toBeLessThan(1);
  return boxes.button;
}

test("keeps clock and construction controls horizontal, stable and readable across localized narrow layouts", async ({ page }, info) => {
  const touch = !!info.project.use.hasTouch, errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  const fixture = EXAMPLES.find((example) => example.id === "half-adder")!.build();
  fixture.name = "A clear workbench";
  fixture.circuits[fixture.main]!.parts.push({ id: "layout-clock", kind: "clock", x: 0, y: 20, rot: 0, props: {} });
  const chooser = page.waitForEvent("filechooser");
  await activate(page.getByRole("button", { name: "Open file", exact: true }), touch);
  await (await chooser).setFiles({ name: "clear-controls.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  await expect(page.locator(".scene3d-gl canvas")).toHaveCount(0);
  const control = page.locator(".sim-controls > button");
  if (await control.getAttribute("aria-label") === "Pause") await activate(control, touch);
  const idle = await horizontalClock(page);
  const projectX = (await page.locator(".cs-project-options-trigger").boundingBox())!.x;
  await activate(control, touch);
  await expect(control).toHaveAccessibleName("Pause");
  const running = await horizontalClock(page);
  expect(running.width).toBe(idle.width);
  expect((await page.locator(".cs-project-options-trigger").boundingBox())!.x).toBe(projectX);
  await activate(control, touch);
  await expect(control).toHaveAccessibleName("Run");
  const tools = await page.locator(".cs-pro-toolbar .icon-btn").evaluateAll((buttons) => buttons.flatMap((button) => {
    const label = button.querySelector("span"), icon = button.querySelector("svg");
    if (!label || !icon || !label.getBoundingClientRect().width) return [];
    const a = icon.getBoundingClientRect(), b = label.getBoundingClientRect();
    return [{ label: button.getAttribute("aria-label"), iconRight: a.right, labelLeft: b.left, centers: Math.abs(a.y + a.height / 2 - b.y - b.height / 2), height: button.getBoundingClientRect().height }];
  }));
  expect(tools.length).toBeGreaterThanOrEqual(4);
  for (const tool of tools) { expect(tool.iconRight, tool.label!).toBeLessThanOrEqual(tool.labelLeft); expect(tool.centers, tool.label!).toBeLessThan(1); expect(tool.height).toBeGreaterThanOrEqual(44); }
  await openAnalyze(page, touch);
  await activate(page.getByRole("button", { name: translate("en", "sim.slowmo"), exact: true }), touch);
  await page.keyboard.press("Escape");
  await expect(page.locator('.cs-analysis-label[data-slowmo="true"] svg')).toBeVisible();
  await expect(page.locator(".cs-analyze-trigger")).toHaveAttribute("aria-description", translate("en", "sim.slowmo"));
  await capture(page, info, "editor-horizontal-controls");

  await page.setViewportSize({ width: 320, height: 844 });
  const measurements = [];
  for (const { id: locale } of LOCALES) {
    await openProjectOptions(page);
    await page.locator(".topbar .locale-picker select").selectOption(locale);
    await closeProjectOptions(page);
    const before = await horizontalClock(page);
    await activate(control, touch);
    await expect(control).toHaveAccessibleName(translate(locale, "sim.pause"));
    expect((await horizontalClock(page)).width).toBe(before.width);
    await activate(control, touch);
    const title = page.getByRole("textbox", { name: translate(locale, "top.projectName"), exact: true });
    expect((await title.boundingBox())!.width).toBeGreaterThanOrEqual(60);
    const bounds = await page.locator(".topbar").evaluate((bar) => [...bar.querySelectorAll("button")].filter((button) => button.offsetParent !== null).map((button) => { const r = button.getBoundingClientRect(); return { label: button.getAttribute("aria-label"), x: r.x, right: r.right, height: r.height }; }));
    for (const bound of bounds) { expect(bound.x, `${locale}: ${bound.label}`).toBeGreaterThanOrEqual(0); expect(bound.right, `${locale}: ${bound.label}`).toBeLessThanOrEqual(320); expect(bound.height, `${locale}: ${bound.label}`).toBeGreaterThanOrEqual(44); }
    const goal = page.locator(".obj-mini"), diagnostic = page.locator(".slowmo-badge");
    await expect(goal).toHaveAccessibleName(new RegExp(`^${translate(locale, "research.objectives")}: \\d+$`));
    await expect(diagnostic).toContainText(translate(locale, "sim.slowmoBadge"));
    const goalBox = (await goal.boundingBox())!, diagnosticBox = (await diagnostic.boundingBox())!;
    expect(goalBox.width).toBeGreaterThanOrEqual(44); expect(goalBox.height).toBeGreaterThanOrEqual(44);
    for (const box of [goalBox, diagnosticBox]) { expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(320); expect(box.y).toBeGreaterThanOrEqual(0); expect(box.y + box.height).toBeLessThanOrEqual(844); }
    expect(diagnosticBox.x + diagnosticBox.width, `${locale}: goal owns its own column`).toBeLessThanOrEqual(goalBox.x - 12);
    expect(await diagnostic.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    const result = await new AxeBuilder({ page }).include(".topbar").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(result.violations.map(({ id }) => id), locale).toEqual([]);
    measurements.push({ locale, bounds, clock: before, goal: goalBox, diagnostic: diagnosticBox });
  }
  await info.attach("localized-clock-layout", { body: JSON.stringify(measurements, null, 2), contentType: "application/json" });
  await capture(page, info, "editor-horizontal-controls-320");
  await activate(page.locator(".obj-mini"), touch);
  const objectives = page.locator(".obj-hud");
  await expect(objectives).toBeVisible();
  const closeObjectives = objectives.getByRole("button", { name: translate(LOCALES.at(-1)!.id, "gm.close"), exact: true });
  await expect.poll(async () => (await closeObjectives.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await activate(closeObjectives, touch);
  await expect(objectives).toHaveCount(0);
  await expect(page.locator(".obj-mini")).toBeVisible();
  expect(errors).toEqual([]);
});
