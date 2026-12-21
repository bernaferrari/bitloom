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

test("a blank circuit offers a direct first part and a named, undoable starter", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); });
  await page.goto("/#/");
  await page.getByRole("button", { name: "New circuit", exact: true }).click();
  const welcome = page.getByRole("region", { name: "Start with one part", exact: true });
  await expect(welcome).toBeVisible();
  await expect(page.locator(".cs-pro-properties-panel")).toBeHidden();
  if (await page.locator('.cs-pro-workspace-panels[data-compact="true"]').count()) {
    const emptyWidth = (await page.locator(".stage").boundingBox())!.width;
    await page.getByRole("button", { name: "Show panels", exact: true }).click();
    expect((await page.locator(".stage").boundingBox())!.width).toBe(emptyWidth);
    await page.getByRole("button", { name: "Close panel", exact: true }).click();
  }
  const commands = page.getByRole("group", { name: "Commands", exact: true });
  await evidence(page, info, "welcoming-workbench");
  const add = welcome.getByRole("button", { name: "Add part", exact: true });
  await add.click();
  const picker = page.getByRole("combobox", { name: "Add a part…", exact: true });
  await expect(picker).toBeFocused();
  await picker.press("Escape");
  await expect(add).toBeFocused();
  await add.click();
  await picker.fill("switch");
  await picker.press("Enter");
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);
  await expect(welcome).toHaveCount(0);
  await commands.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(welcome).toBeVisible();
  await commands.getByRole("button", { name: "Redo", exact: true }).click();
  await expect(page.locator(".canvas [data-part]")).toHaveCount(1);
  await commands.getByRole("button", { name: "Undo", exact: true }).click();
  await welcome.getByRole("button", { name: "Try an AND circuit", exact: true }).click();
  await expect(page.locator(".canvas [data-part]")).toHaveCount(4);
  await expect(welcome).toHaveCount(0);

  const camera = await page.locator(".cv-top > g").first().getAttribute("transform");
  const stage = (await page.locator(".stage").boundingBox())!;
  const show = page.getByRole("button", { name: "Show panels", exact: true });
  if (await show.isVisible()) await show.click();
  const compact = page.locator('.cs-pro-workspace-panels[data-compact="true"]');
  if (await compact.count()) {
    const tabs = compact.locator(".cs-pro-panel-tabs");
    await tabs.getByRole("tab", { name: "Inspect", exact: true }).click();
    await expect(page.locator(".cs-pro-parts-panel")).toBeHidden();
    await expect(page.locator(".cs-pro-properties-panel")).toBeVisible();
    await tabs.getByRole("tab", { name: "Parts", exact: true }).click();
    const search = page.getByRole("searchbox", { name: "Search parts…", exact: true });
    await search.fill("nand");
    await tabs.getByRole("tab", { name: "Inspect", exact: true }).click();
    await tabs.getByRole("tab", { name: "Parts", exact: true }).click();
    await expect(search).toHaveValue("nand");
    await expect(page.locator(".stage")).toHaveJSProperty("clientWidth", stage.width);
    expect(await page.locator(".cv-top > g").first().getAttribute("transform")).toBe(camera);
    await evidence(page, info, "single-workbench-panel");
    await search.press("Enter");
    const held = page.locator(".part-card-place").first();
    await expect(page.locator(".cs-pro-panel-header")).toHaveCount(0);
    await expect(page.locator(".cs-placement-actions")).toBeFocused();
    await show.click();
    await expect(compact.locator(".cs-pro-panel-header")).toBeVisible();
    await held.focus();
    await expect(held).toHaveAttribute("aria-pressed", "true");
    await held.press("Escape");
    await expect(held).toHaveAttribute("aria-pressed", "false");
    await expect(compact.locator(".cs-pro-panel-header")).toBeVisible();
    await expect(page.locator(".cs-placement-actions")).toHaveCount(0);
    await held.press("Escape");
    await expect(show).toBeFocused();
    await show.click();
    await tabs.getByRole("tab", { name: "Inspect", exact: true }).click();
  }
  const stats = page.locator(".cs-circuit-stats");
  await expect(stats).not.toHaveAttribute("open", "");
  await stats.locator("summary").click();
  await expect(stats).toHaveAttribute("open", "");
  await expect(stats).toContainText("Transistors");
  await stats.locator("summary").click();
  const accessibility = await new AxeBuilder({ page }).include(".editor").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(accessibility.violations).toEqual([]);
  expect(errors).toEqual([]);
});
