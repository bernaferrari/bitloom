import { expect, test } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { openAnalyze, visibleParts } from "./editor-controls";

test.use({ actionTimeout: 10_000 });

for (const theme of ["light", "dark"]) test(`Home, teachers, searchable Help and circuit editing in ${theme}`, async ({ page }, info) => {
  test.setTimeout(120_000);
  await page.addInitScript(theme => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); localStorage.setItem("forge:theme", theme); }, theme);
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
  await page.goto("/#/");
  const directory = resolve(info.config.rootDir, "../../../docs/release-evidence/images"); await mkdir(directory, { recursive: true });
  await expect(page.locator(".cs-home-hero").getByRole("button", { name: "New circuit", exact: true })).toBeVisible();
  await expect(page.locator(".cs-home-top").getByRole("button", { name: "Help", exact: true })).toBeVisible();
  const a = page.getByRole("switch", { name: "A", exact: true });
  const before = await a.getAttribute("aria-checked"); await a.click();
  await expect(a).toHaveAttribute("aria-checked", before === "true" ? "false" : "true");
  for (const card of await page.locator('[data-home-section="examples"] .cs-home-card').all()) await card.scrollIntoViewIfNeeded();
  await page.locator('[data-home-section="examples"]').scrollIntoViewIfNeeded();
  await page.screenshot({ path: resolve(directory, `forge-examples-${theme}-${info.project.name}.png`) });
  await page.locator(".cs-home-hero").scrollIntoViewIfNeeded();
  await page.screenshot({ path: resolve(directory, `forge-home-${theme}-${info.project.name}.png`) });
  await page.getByRole("button", { name: "Help", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "A little help. A lot to build.", exact: true })).toBeVisible();
  const search = page.getByRole("searchbox", { name: "Search help", exact: true });
  await search.fill("tunnel");
  await expect(page.getByRole("row", { name: /Tunnel/ })).toContainText("Tag");
  await search.fill("not-a-real-topic-xyz");
  await expect(page.getByRole("heading", { name: "No matches yet", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Clear search", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Keyboard reference", exact: true })).toBeVisible();
  await page.screenshot({ path: resolve(directory, `forge-help-${theme}-${info.project.name}.png`), fullPage: true });
  await page.getByRole("button", { name: "Teach", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Create a circuit activity", exact: true })).toBeVisible();
  await expect(page.getByText("This browser is in local mode", { exact: true })).toBeVisible();
  await page.screenshot({ path: resolve(directory, `forge-teachers-${theme}-${info.project.name}.png`), fullPage: true });
  await page.getByRole("button", { name: "Home", exact: true }).click();
  const fixture = { id: "polish", name: "Power tools", main: "main", updatedAt: 0, circuits: { main: { id: "main", name: "Main", notes: [], parts: [
    { id: "source", kind: "number", x: 0, y: 0, rot: 0, props: { bits: 8 } },
    { id: "output", kind: "probe", x: 12, y: 0, rot: 0, props: { bits: 8 } },
    { id: "g1", kind: "and", x: 0, y: 7, rot: 0, props: { bits: 1 } },
    { id: "g2", kind: "or", x: 10, y: 7, rot: 0, props: { bits: 4, negate: 2 } },
    { id: "rom", kind: "rom", x: 22, y: 0, rot: 0, props: { bits: 8, addr: 2, data: "00 01 02 03" } },
  ], wires: [{ id: "wire", from: { part: "source", pin: "o" }, to: { part: "output", pin: "i" } }] } } };
  const chooser = page.waitForEvent("filechooser"); await page.getByRole("button", { name: "Open file", exact: true }).first().click();
  await (await chooser).setFiles({ name: "power-tools.forge.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(fixture)) });
  // Core controls must be understandable without hover, and estimates stay opt-in.
  await expect(visibleParts(page).getByText("All parts", { exact: true })).toBeVisible();
  await expect(visibleParts(page).getByRole("button", { name: "AND", exact: true }).locator("span:not([aria-hidden])").filter({ hasText: /^AND$/ })).toBeVisible();
  await expect(page.locator(".cs-editor-dock .cs-dock-cost")).toHaveCount(0);
  await page.getByRole("button", { name: "All parts", exact: true }).click();
  const catalog = page.getByRole("dialog", { name: "All parts", exact: true });
  await expect(catalog.getByRole("combobox", { name: "Filter parts by category" })).toHaveValue("common");
  await expect(catalog.locator(".cs-catalog-card-place")).toHaveCount(9);
  await expect(catalog.locator(".cs-catalog-cost")).toHaveCount(0);
  await catalog.getByRole("combobox", { name: "Filter parts by category" }).selectOption("gates");
  // Searching must escape the selected shelf (tunnels are not gates).
  await catalog.getByRole("searchbox").fill("Tunnel");
  await expect(catalog.locator(".cs-catalog-card-place")).toHaveCount(2);
  await page.screenshot({ path: resolve(directory, `forge-catalog-${theme}-${info.project.name}.png`) });
  await catalog.getByRole("button", { name: "Close", exact: true }).click();
  await page.locator('.canvas [data-part="g1"]').click();
  await page.locator('.canvas [data-part="g2"]').click({ modifiers: ["Shift"] });
  await expect(page.locator(".cs-board-tip")).toHaveCount(0);
  const bits = page.locator(".cs-shared-properties").getByLabel("Bits", { exact: true });
  await expect(bits).toHaveAttribute("placeholder", "Mixed values");
  await bits.fill("8"); await bits.press("Tab"); await expect(bits).toHaveValue("8");
  const invertedA = page.locator(".cs-shared-properties").getByRole("checkbox", { name: "Negate input A", exact: true });
  const invertedB = page.locator(".cs-shared-properties").getByRole("checkbox", { name: "Negate input B", exact: true });
  await expect(invertedB).toHaveJSProperty("indeterminate", true);
  await invertedA.check();
  await expect(invertedA).toBeChecked();
  await expect(invertedB).toHaveJSProperty("indeterminate", true);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(invertedA).not.toBeChecked();
  await expect(invertedB).toHaveJSProperty("indeterminate", true);
  await page.screenshot({ path: resolve(directory, `forge-properties-${theme}-${info.project.name}.png`) });
  // On a narrow canvas, dismiss the floating properties card before choosing the part behind it.
  if (await page.locator('.cs-pro-workspace-panels[data-docked="false"]').isVisible()) await page.getByRole("button", { name: "Close panel", exact: true }).click();
  await page.locator('.canvas [data-part="rom"]').click();
  await page.locator(".cs-debug-memory summary").click();
  const word = page.getByRole("textbox", { name: "Address 0", exact: true });
  await word.fill("A5"); await word.press("Enter"); await expect(word).toHaveValue("A5");
  await page.screenshot({ path: resolve(directory, `forge-memory-${theme}-${info.project.name}.png`) });
  // Wires are canvas-painted; their SVG hit path exists only while hovered or selected.
  if (await page.locator('.cs-pro-workspace-panels[data-docked="false"]').isVisible()) await page.getByRole("button", { name: "Close panel", exact: true }).click();
  // This straight 8-bit fixture wire runs from (3,1) to (12,1) in grid units.
  const wirePoint = await page.locator("svg.canvas").evaluate(svg => {
    const world = svg.querySelector("g[transform]") as SVGGElement;
    const point = new DOMPoint(80, 10).matrixTransform(world.getScreenCTM()!);
    return { x: point.x, y: point.y };
  });
  console.log("polish: wire probe", wirePoint);
  await page.mouse.move(wirePoint.x, wirePoint.y);
  await page.mouse.click(wirePoint.x, wirePoint.y, { button: "right" });
  await page.getByRole("menuitem", { name: /Pin value/i }).click();
  await expect(page.locator('[data-wire-probe="wire"]')).toBeVisible();
  console.log("polish: opening timeline");
  await openAnalyze(page, !!info.project.use.hasTouch);
  await page.getByRole("button", { name: /^Timeline(?: T)?$/ }).click();
  console.log("polish: timeline selected");
  const wave = page.locator("canvas.waves"); await expect(wave).toBeVisible();
  await wave.focus(); await wave.press("ArrowLeft");
  await expect(page.getByRole("button", { name: "Clear cursors", exact: true })).toBeEnabled();
  await page.screenshot({ path: resolve(directory, `forge-probes-timeline-${theme}-${info.project.name}.png`) });
  expect(errors).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
