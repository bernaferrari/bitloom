import { openCircuitNavigator, setPartsOpen } from "./editor-controls";
import { openProjectOptions, closeProjectOptions } from "./project-options";
import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { translate } from "../src/i18n";
import "../src/i18n-fr";
import "../src/i18n-hi";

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

test("reads component descriptions and recovers searches without placing unwanted parts", async ({ page }, info) => {
  const touch = !!info.project.use.hasTouch;
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/");
  await activate(page.getByRole("button", { name: "New circuit", exact: true }), touch);
  await expect(page.locator(".editor")).toBeVisible();
  const search = page.getByRole("searchbox", { name: "Search parts…", exact: true });
  if (await page.locator(".editor").getAttribute("data-pro-panels") === "closed") await activate(page.getByRole("button", { name: "Show panels", exact: true }), touch);
  await expect(search).toBeVisible();
  await expect(page.locator(".scene3d-gl canvas")).toHaveCount(0);
  const catalog = page.locator(".cs-part-catalog");
  const category = page.getByRole("combobox", { name: "Filter parts by category", exact: true });
  await search.fill("clock");
  const clock = catalog.getByRole("button", { name: "Clock", exact: true });
  const description = clock.locator(".cs-part-card-description");
  const textLayout = await description.evaluate((element) => {
    const style = getComputedStyle(element);
    return { size: Number.parseFloat(style.fontSize), wrap: style.whiteSpace, clamp: style.webkitLineClamp, height: element.clientHeight, scrollHeight: element.scrollHeight };
  });
  expect(textLayout.size).toBeGreaterThanOrEqual(12);
  expect(textLayout.wrap).toBe("normal");
  expect(textLayout.clamp).toBe("2");
  if (!touch) expect(textLayout.scrollHeight).toBeLessThanOrEqual(textLayout.height + 1);
  const row = await clock.boundingBox();
  expect(row!.height).toBeGreaterThanOrEqual(44);
  expect(row!.height).toBeLessThanOrEqual(76);
  await activate(page.getByRole("button", { name: "Clear search", exact: true }), touch);

  // Tab and arrow focus must never disappear beneath the sticky search/filter stack.
  await search.press("ArrowDown");
  await page.keyboard.press("End");
  const last = catalog.locator(".part-card-place").last();
  await expect(last).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Home");
  const first = catalog.locator(".part-card-place").first();
  await expect(first).toBeFocused();
  const firstBox = (await first.boundingBox())!;
  const toolsBox = (await catalog.locator(".cs-part-catalog-tools").boundingBox())!;
  expect(firstBox.y).toBeGreaterThanOrEqual(toolsBox.y + toolsBox.height - 0.5);
  await evidence(page, info, "catalog-readable-descriptions");
  await accessibility(page, info, "catalog-readable-descriptions");

  await category.selectOption("memory");
  await search.fill("in");
  const filteredCount = await catalog.locator(".part-card-place").count();
  expect(filteredCount).toBeGreaterThan(0);
  await activate(catalog.getByRole("button", { name: /\d+ more in other categories/ }), touch);
  await expect(category).toHaveValue("all");
  await expect(search).toHaveValue("in");
  await expect(search).toBeFocused();
  expect(await catalog.locator(".part-card-place").count()).toBeGreaterThan(filteredCount);
  await search.fill("no-such-component");
  await activate(catalog.getByRole("button", { name: "Browse all parts", exact: true }), touch);
  await expect(search).toHaveValue("");
  await expect(search).toBeFocused();
  await expect(category).toHaveValue("all");
  await expect(page.locator(".canvas [data-part]")).toHaveCount(0);

  await activate(page.locator(".cs-pro-toolbar").getByRole("button", { name: "Add part", exact: true }), touch);
  const quick = page.locator(".cs-part-quick");
  const input = quick.getByRole("combobox", { name: "Add a part…", exact: true });
  await input.fill("nand");
  const clear = quick.getByRole("button", { name: "Clear search", exact: true });
  const close = quick.getByRole("button", { name: "Close", exact: true });
  await expect(clear).toHaveText("Clear");
  const clearBox = (await clear.boundingBox())!;
  const closeBox = (await close.boundingBox())!;
  expect(clearBox.width).toBeGreaterThanOrEqual(44);
  expect(clearBox.height).toBeGreaterThanOrEqual(44);
  expect(clearBox.x + clearBox.width).toBeLessThanOrEqual(closeBox.x);
  const option = quick.getByRole("option", { name: "NAND", exact: true });
  await expect(option).toHaveAccessibleDescription("The universal gate. 0 only when every input is 1.");
  expect(await option.locator("small").evaluate((element) => element.scrollHeight <= element.clientHeight + 1)).toBe(true);
  await evidence(page, info, "quick-add-readable-descriptions");
  await accessibility(page, info, "quick-add-readable-descriptions");
  await input.fill("no-such-component");
  await activate(quick.getByRole("button", { name: "Browse all parts", exact: true }), touch);
  await expect(input).toHaveValue("");
  await expect(input).toBeFocused();
  await expect(quick.getByRole("option")).toHaveCount(12);
  await activate(close, touch);
  await expect(quick).toHaveCount(0);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(0);
  await openCircuitNavigator(page, touch);
  const navigator = page.getByRole("dialog", { name: "Circuit navigator", exact: true });
  await expect(navigator.getByRole("button", { name: "Undo", exact: true })).toBeDisabled();
  await activate(navigator.getByRole("button", { name: "Back to circuit", exact: true }), touch);

  await openProjectOptions(page);
  await page.locator(".topbar .locale-picker select").selectOption("pt");
  await closeProjectOptions(page);
  await activate(page.locator(".cs-pro-toolbar").getByRole("button", { name: "Adicionar peça", exact: true }), touch);
  const localized = quick.getByRole("combobox", { name: "Adicionar peça…", exact: true });
  await localized.fill("nand");
  await expect(quick.getByRole("button", { name: "Limpar busca", exact: true })).toHaveText("Limpar");
  await expect(quick.getByRole("button", { name: "Fechar", exact: true })).toBeVisible();
  await evidence(page, info, "quick-add-portuguese");
  await accessibility(page, info, "quick-add-portuguese");
  await activate(quick.getByRole("button", { name: "Fechar", exact: true }), touch);
  await setPartsOpen(page, false, touch);
  const originalViewport = page.viewportSize()!;
  await page.setViewportSize({ width: 320, height: 844 });
  const narrow: { locale: string; inputWidth: number; popupWidth: number }[] = [];
  for (const locale of ["fr", "hi"] as const) {
    await openProjectOptions(page);
    await page.locator(".topbar .locale-picker select").selectOption(locale);
    await closeProjectOptions(page);
    await activate(page.locator(".cs-pro-toolbar").getByRole("button", { name: translate(locale, "tool.add"), exact: true }), touch);
    const narrowInput = quick.getByRole("combobox", { name: translate(locale, "quick.placeholder"), exact: true });
    await narrowInput.fill("nand");
    const inputBox = (await narrowInput.boundingBox())!;
    const popupBox = (await quick.boundingBox())!;
    const clearBox = (await quick.locator(".quick-add-clear").boundingBox())!;
    const closeBox = (await quick.getByRole("button", { name: translate(locale, "gm.close"), exact: true }).boundingBox())!;
    expect(inputBox.width).toBeGreaterThanOrEqual(100);
    await expect(page.locator(".topbar .cs-signal-toggle > span").first()).toBeVisible();
    await expect(page.locator(".topbar .cs-signal-toggle > span").first()).toHaveText("01");
    expect(popupBox.x).toBeGreaterThanOrEqual(0);
    expect(popupBox.x + popupBox.width).toBeLessThanOrEqual(320);
    expect(clearBox!.x + clearBox!.width).toBeLessThanOrEqual(closeBox.x);
    narrow.push({ locale, inputWidth: inputBox.width, popupWidth: popupBox.width });
    if (locale === "fr") await evidence(page, info, "quick-add-french-narrow");
    await activate(quick.getByRole("button", { name: translate(locale, "gm.close"), exact: true }), touch);
  }
  await info.attach("narrow-localized-quick-add", { body: JSON.stringify(narrow, null, 2), contentType: "application/json" });
  await page.setViewportSize(originalViewport);
  expect(errors).toEqual([]);
});
