import { openAnalyze, setPartsOpen } from "./editor-controls";
import { copyFile, mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { LOCALES, translate } from "../src/i18n";
import type { Project } from "../src/model/types";
import { closeProjectOptions, openProjectOptions } from "./project-options";

async function activate(target: Locator, touch: boolean) {
  if (touch) await target.tap();
  else { await target.focus(); await target.press("Enter"); }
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

test("makes construction, placement recovery, history and secondary project controls explicit", async ({ page }, info) => {
  const touch = !!info.project.use.hasTouch;
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  await activate(page.getByRole("button", { name: "New circuit", exact: true }), touch);
  const toolbar = page.locator(".cs-pro-toolbar");
  await expect(toolbar).toBeVisible();
  await expect(page.locator(".scene3d-gl canvas")).toHaveCount(0);
  await expect(toolbar.getByRole("button", { name: "Timeline", exact: true })).toHaveCount(0);
  await expect(toolbar.getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
  await expect(toolbar.getByRole("button", { name: "Add part", exact: true })).toHaveText("Add part");
  await evidence(page, info, "editor-clear-start");

  const name = page.getByRole("textbox", { name: "Circuit name", exact: true });
  const originalName = await name.inputValue();
  await name.fill("Do not keep");
  await name.press("Escape");
  await expect(name).toHaveValue(originalName);
  await name.fill("An approachable circuit");
  await name.press("Enter");
  await expect(name).toHaveValue("An approachable circuit");

  await activate(toolbar.getByRole("button", { name: "Add part", exact: true }), touch);
  const quick = page.locator(".cs-part-quick");
  await quick.getByRole("combobox").fill("nand");
  await activate(quick.getByRole("option", { name: "NAND", exact: true }), touch);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);
  await activate(toolbar.getByRole("button", { name: "Undo", exact: true }), touch);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(0);
  await activate(toolbar.getByRole("button", { name: "Redo", exact: true }), touch);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);

  await setPartsOpen(page, true, touch);
  const catalog = page.locator(".cs-part-catalog");
  await catalog.getByRole("searchbox").fill("not");
  await activate(catalog.getByRole("button", { name: "NOT", exact: true }), touch);
  const placement = page.locator(".cs-placement-actions");
  await expect(placement).toHaveAccessibleName("Placing NOT");
  await expect(placement.getByRole("status")).toContainText("Click or tap the canvas to place");
  await activate(placement.getByRole("button", { name: /Rotate/ }), touch);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);
  await accessibility(page, info, "explicit-placement");
  await activate(placement.getByRole("button", { name: /Cancel/ }), touch);
  await expect(placement).toHaveCount(0);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);
  await setPartsOpen(page, true, touch);
  await activate(catalog.getByRole("button", { name: "NOT", exact: true }), touch);
  await activate(placement.getByRole("button", { name: /Rotate/ }), touch);
  await setPartsOpen(page, false, touch);
  await evidence(page, info, "editor-explicit-placement");
  const stage = (await page.locator(".stage").boundingBox())!;
  if (touch) await page.touchscreen.tap(stage.x + stage.width * 0.3, stage.y + stage.height * 0.6);
  else await page.mouse.click(stage.x + stage.width * 0.3, stage.y + stage.height * 0.6);
  await expect(placement).toHaveCount(0);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(2);
  await activate(toolbar.getByRole("button", { name: "Undo", exact: true }), touch);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);
  await activate(toolbar.getByRole("button", { name: "Redo", exact: true }), touch);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(2);

  const options = page.locator(".cs-project-options-trigger");
  await activate(options, touch);
  await expect(page.locator(".cs-project-options-panel")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".cs-project-options-panel")).toHaveCount(0);
  await expect(options).toBeFocused();
  await openProjectOptions(page);
  const pending = page.waitForEvent("download");
  await activate(page.getByRole("button", { name: "Export", exact: true }), touch);
  const document = JSON.parse(await readFile((await (await pending).path())!, "utf8")) as Project;
  expect(document.name).toBe("An approachable circuit");
  expect(document.circuits[document.main]!.parts.find((part) => part.kind === "not")!.rot).toBe(1);
  await expect(page.locator(".cs-project-options-panel")).toHaveCount(0);
  await expect(options).toBeFocused();

  await openAnalyze(page, touch);
  await activate(page.getByRole("button", { name: translate("en", "sim.slowmo"), exact: true }), touch);
  await page.keyboard.press("Escape");
  const measurements = [];
  for (const { id: locale } of LOCALES) {
    await openProjectOptions(page);
    await page.locator(".topbar .locale-picker select").selectOption(locale);
    await closeProjectOptions(page);
    await openAnalyze(page, touch);
    await expect(page.getByRole("button", { name: translate(locale, "sim.slowmo"), exact: true })).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    await openProjectOptions(page);
    const boxes = await page.locator(".topbar").evaluate((bar) => [...bar.querySelectorAll("button, select")].filter((node) => (node as HTMLElement).offsetParent !== null).map((node) => {
      const rect = node.getBoundingClientRect();
      return { text: node.getAttribute("aria-label") || node.textContent, x: rect.x, right: rect.right, height: rect.height };
    }));
    for (const box of boxes) { expect(box.x).toBeGreaterThanOrEqual(0); expect(box.right).toBeLessThanOrEqual(page.viewportSize()!.width); }
    measurements.push({ locale, boxes });
    await accessibility(page, info, `options-${locale}`);
    await closeProjectOptions(page);
  }
  await openProjectOptions(page);
  await page.locator(".topbar .locale-picker select").selectOption("en");
  await evidence(page, info, "editor-project-options");
  await closeProjectOptions(page);
  await openAnalyze(page, touch);
  await activate(page.getByRole("button", { name: translate("en", "sim.slowmo"), exact: true }), touch);
  await page.keyboard.press("Escape");
  await info.attach("localized-chrome-bounds", { body: JSON.stringify(measurements, null, 2), contentType: "application/json" });
  expect(errors).toEqual([]);
});
