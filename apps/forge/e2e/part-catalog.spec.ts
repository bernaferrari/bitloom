import { selectView, setPartsOpen } from "./editor-controls";
import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type TestInfo } from "@playwright/test";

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

async function showParts(page: Page) {
  await setPartsOpen(page, true);
  await expect(page.locator(".cs-part-catalog")).toBeVisible();
}

test("the catalog finds exact parts, exposes every quick-add match, and keeps reusable chips discoverable", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem("forge:locale", "en");
  });
  await page.goto("/#/");
  await page.getByRole("button", { name: "New circuit", exact: true }).click();
  await selectView(page, "Schematic");
  const search = page.getByRole("searchbox", { name: "Search parts…", exact: true });
  await showParts(page);
  await expect(search).toBeVisible();
  await evidence(page, info, "part-catalog");
  await accessibility(page, info, "part-catalog");

  const category = page.getByRole("combobox", { name: "Filter parts by category", exact: true });
  await expect(category).toHaveValue("all");
  await category.selectOption("memory");
  await search.fill("nand gate");
  await expect(page.locator(".parts-search-status")).toContainText("No parts match");
  await page.getByRole("button", { name: "Search all categories", exact: true }).click();
  await expect(category).toHaveValue("all");
  await expect(search).toHaveValue("nand gate");
  await expect(search).toBeFocused();
  await search.fill("or");
  await expect(page.locator(".part-card-place").first()).toHaveAccessibleName("OR");
  await evidence(page, info, "part-catalog-search");
  await search.press("Enter");
  await expect(page.locator(".part-card-place").first()).toHaveAttribute("aria-pressed", "true");
  if (await page.locator(".cs-pro-workspace-panels").getAttribute("data-compact") === "true") await expect(page.locator(".cs-placement-actions")).toBeFocused();
  else await expect(page.locator(".part-card-place").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".part-card-place").first()).toHaveAttribute("aria-pressed", "false");
  await showParts(page);
  await search.press("Enter");
  const canvas = page.locator(".canvas");
  await canvas.click({ position: { x: 120, y: 180 } });
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);
  await showParts(page);
  await search.fill("");

  // A category in the sidebar does not constrain the independently opened quick add.
  await category.selectOption("memory");
  await page.getByRole("button", { name: "Add part", exact: true }).click();
  const quick = page.getByRole("combobox", { name: "Add a part…", exact: true });
  await expect(quick).toBeFocused();
  await quick.fill("in");
  const options = page.locator(".quick-add").getByRole("option");
  expect(await options.count()).toBeGreaterThan(12);
  await quick.press("End");
  await quick.press("Shift+Home");
  expect(await quick.evaluate((element) => ({ start: (element as HTMLInputElement).selectionStart, end: (element as HTMLInputElement).selectionEnd }))).toEqual({ start: 0, end: 2 });
  for (let index = 1; index < await options.count(); index++) await quick.press("ArrowDown");
  await expect(quick).toHaveAttribute("aria-activedescendant", (await options.last().getAttribute("id"))!);
  await expect(options.last()).toBeInViewport({ ratio: 0.99 });
  await evidence(page, info, "part-quick-add");
  await accessibility(page, info, "part-quick-add");
  for (let index = 1; index < await options.count(); index++) await quick.press("ArrowUp");
  await expect(quick).toHaveAttribute("aria-activedescendant", (await options.first().getAttribute("id"))!);
  await quick.fill("switch");
  await expect(options.first()).toHaveAccessibleName("Switch");
  await quick.press("Enter");
  await expect(quick).toHaveCount(0);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(2);
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: "Save as chip", exact: true }).click();
  const chipName = "Arithmetic and display controller";
  await page.getByRole("textbox", { name: "Chip name", exact: true }).fill(chipName);
  await page.getByRole("button", { name: "Create chip", exact: true }).click();
  await showParts(page);
  await category.selectOption("all");
  await expect(page.locator(".part-card-place").first()).toHaveAccessibleName(chipName);
  const name = page.locator(".cs-part-card-name").first();
  expect(await name.evaluate((element) => element.scrollWidth <= element.clientWidth + 1)).toBe(true);
  const openChip = page.getByRole("button", { name: `Open chip: ${chipName}`, exact: true });
  await expect(openChip).toBeVisible();
  const editBounds = await openChip.boundingBox();
  expect(editBounds!.width).toBeGreaterThanOrEqual(44);
  expect(editBounds!.height).toBeGreaterThanOrEqual(44);
  const placeBounds = await page.getByRole("button", { name: chipName, exact: true }).boundingBox();
  expect(placeBounds!.x + placeBounds!.width).toBeLessThanOrEqual(editBounds!.x + 0.5);
  const editIconBounds = await openChip.locator("svg").boundingBox();
  expect(editIconBounds!.width).toBe(14);
  expect(editIconBounds!.height).toBe(14);
  await evidence(page, info, "part-catalog-chip");
  await accessibility(page, info, "part-catalog-chip");
  await openChip.click();
  await expect(page.locator(".part-card-place").filter({ hasText: chipName })).toHaveCount(0);
  expect(errors).toEqual([]);
});
