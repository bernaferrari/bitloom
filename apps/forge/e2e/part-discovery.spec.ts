import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { setPartsOpen } from "./editor-controls";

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
async function accessible(page: Page, selector: string) {
  const result = await new AxeBuilder({ page }).include(selector).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(result.violations.map(({ id, nodes }) => ({ id, nodes: nodes.map((node) => node.target) }))).toEqual([]);
}

test("finds familiar functions in both pickers and remembers the catalog through Layers", async ({ page }, info) => {
  const touch = !!info.project.use.hasTouch, errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  await activate(page.getByRole("button", { name: "New circuit", exact: true }), touch);
  await setPartsOpen(page, true, touch);
  const catalog = page.locator(".cs-part-catalog"), search = catalog.getByRole("searchbox");
  await search.fill("data selector");
  await expect(catalog.locator(".part-card-place").first()).toHaveAccessibleName("Multiplexer");
  await expect(page.locator(".cs-placement-actions")).toHaveCount(0);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(0);
  await catalog.getByRole("combobox", { name: "Filter parts by category", exact: true }).selectOption("memory");
  await search.fill("flipflop");
  await expect(catalog.locator(".part-card-place").first()).toHaveAccessibleName("D Flip-Flop");
  const tabs = page.locator(".forge-left .panel-tabs");
  await activate(tabs.getByRole("tab", { name: "Layers", exact: true }), touch);
  await expect(catalog).toBeHidden();
  await activate(tabs.getByRole("tab", { name: "Parts", exact: true }), touch);
  await expect(search).toHaveValue("flipflop");
  await expect(catalog.getByRole("combobox")).toHaveValue("memory");
  await expect(catalog.locator(".part-card-place").first()).toHaveAccessibleName("D Flip-Flop");
  await accessible(page, ".forge-left");
  await capture(page, info, "part-discovery-catalog");
  await search.press("Enter");
  await expect(page.locator(".cs-placement-actions")).toContainText("D Flip-Flop");
  await expect(page.locator(".canvas [data-part]")).toHaveCount(0);
  await page.keyboard.press("Escape");

  const commands = page.getByRole("group", { name: "Commands", exact: true });
  await activate(commands.getByRole("button", { name: "Add part", exact: true }), touch);
  const quick = page.getByRole("combobox", { name: "Add a part…", exact: true });
  const options = page.getByRole("listbox", { name: "Parts", exact: true });
  await quick.fill("exclusive or");
  await expect(options.getByRole("option")).toHaveCount(1);
  await expect(options.getByRole("option").first()).toHaveAccessibleName("XOR");
  await expect(options.getByRole("option").first()).toHaveAttribute("aria-selected", "true");
  await accessible(page, ".quick-add");
  await capture(page, info, "part-discovery-quick-add");
  await quick.press("Enter");
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);
  await expect(page.locator(".canvas .kind-xor")).toBeVisible();
  await activate(commands.getByRole("button", { name: "Undo", exact: true }), touch);
  await expect(page.locator(".canvas [data-part]")).toHaveCount(0);
  await activate(commands.getByRole("button", { name: "Redo", exact: true }), touch);
  await expect(page.locator(".canvas .kind-xor")).toBeVisible();
  await activate(commands.getByRole("button", { name: "Add part", exact: true }), touch);
  await quick.fill("¬");
  await expect(options.getByRole("option")).toHaveCount(1);
  await expect(options.getByRole("option").first()).toHaveAccessibleName("NOT");
  await quick.press("Escape");
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);
  expect(errors).toEqual([]);
});
