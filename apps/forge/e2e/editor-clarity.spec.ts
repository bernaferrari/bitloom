import { visibleParts } from "./editor-controls";
import { expect, test } from "@playwright/test";
import { resolve } from "node:path";

for (const theme of ["light", "dark"]) test(`Common parts can be placed and viewed in ${theme}`, async ({ page }, info) => {
  await page.addInitScript(theme => {
    localStorage.clear();
    localStorage.setItem("forge:locale", "en");
    localStorage.setItem("forge:theme", theme);
  }, theme);
  await page.goto("/#/");
  await page.locator(".cs-home-hero").getByRole("button", { name: "New circuit", exact: true }).click();
  await visibleParts(page).getByRole("button", { name: "All parts", exact: true }).click();
  const catalog = page.getByRole("dialog", { name: "All parts", exact: true });
  await expect(catalog.getByRole("combobox", { name: "Filter parts by category" })).toHaveValue("common");
  await expect(catalog).toHaveCSS("opacity", "1");
  await page.screenshot({ animations: "disabled", path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-common-parts-${theme}-${info.project.name}.png`) });
  await catalog.getByRole("checkbox", { name: "Show timing & area", exact: true }).check();
  await expect(catalog.locator(".cs-catalog-cost")).toHaveCount(9);
  await catalog.getByRole("button", { name: "AND", exact: true }).click();
  await expect(catalog).not.toBeVisible();
  const canvas = page.locator("svg.canvas");
  const bounds = (await canvas.boundingBox())!;
  await canvas.click({ position: { x: bounds.width * 0.48, y: bounds.height * 0.45 } });
  await expect(canvas.locator(".kind-and")).toHaveCount(1);
  await expect(page.locator(".cs-placement-actions")).not.toBeVisible();
  if (info.project.use.viewport!.width >= 1200) {
    const rail = page.locator('.cs-pro-workspace-panels[data-docked="true"]');
    const boardBounds = (await page.locator(".canvas-wrap").boundingBox())!;
    const railBounds = (await rail.boundingBox())!;
    expect(boardBounds.x + boardBounds.width).toBeLessThanOrEqual(railBounds.x + 1);
    await expect(rail).toBeVisible();
    await page.getByRole("button", { name: "Close panel", exact: true }).click();
    await expect(rail).toBeVisible();
    await expect(rail.getByText("Select a part or wire to see its properties.")).toBeVisible();
    const unchanged = (await page.locator(".canvas-wrap").boundingBox())!;
    expect(unchanged).toEqual(boardBounds);
  }
  const views = page.locator(".cs-canvas-view-switch");
  await views.getByRole("button", { name: "3D", exact: true }).click();
  await expect(page.locator(".scene3d-gl")).toBeVisible();
  await expect(views.getByRole("button", { name: "3D", exact: true })).toHaveAttribute("aria-pressed", "true");
  await views.getByRole("button", { name: "Schematic", exact: true }).click();
  await expect(canvas.locator(".kind-and")).toHaveCount(1);
});

test("Build and operate an AND circuit from the empty workbench", async ({ page }, info) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); localStorage.setItem("forge:theme", "light"); });
  await page.goto("/#/");
  await page.locator(".cs-home-hero").getByRole("button", { name: "New circuit", exact: true }).click();
  const canvas = page.locator("svg.canvas");
  const place = async (name: string, kind: string, x: number, y: number) => {
    const parts = canvas.locator(`.kind-${kind}`);
    const before = await parts.count();
    await visibleParts(page).getByRole("button", { name, exact: true }).click();
    const box = (await canvas.boundingBox())!;
    await canvas.click({ position: { x: box.width * x, y: box.height * y } });
    await expect(parts).toHaveCount(before + 1);
    return (await parts.last().getAttribute("data-part"))!;
  };
  const a = await place("Switch", "switch", 0.18, 0.32);
  const b = await place("Switch", "switch", 0.18, 0.58);
  const gate = await place("AND", "and", 0.48, 0.44);
  const light = await place("Light", "led", 0.8, 0.44);
  const connect = async (from: string, out: string, to: string, input: string) => {
    const source = (await canvas.locator(`[data-part-of="${from}"][data-pin="${out}"]`).boundingBox())!;
    const target = (await canvas.locator(`[data-part-of="${to}"][data-pin="${input}"]`).boundingBox())!;
    await page.mouse.move(source.x + source.width / 2, source.y + source.height / 2);
    await page.mouse.down();
    await page.mouse.move(target.x + target.width / 2, target.y + target.height / 2, { steps: 12 });
    await page.mouse.up();
  };
  await connect(a, "o", gate, "i0");
  await connect(b, "o", gate, "i1");
  await connect(gate, "o", light, "i");
  const output = canvas.locator(`[data-part="${light}"] [data-light-state]`);
  await expect(output).toHaveAttribute("data-light-state", "low");
  await canvas.locator(`[data-part="${a}"]`).click();
  await expect(output).toHaveAttribute("data-light-state", "low");
  await canvas.locator(`[data-part="${b}"]`).click();
  await expect(output).toHaveAttribute("data-light-state", "high");
  await page.mouse.move(20, 20);
  await page.screenshot({ animations: "disabled", path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-workbench-building-${info.project.name}.png`) });
  await canvas.locator(`[data-part="${a}"]`).click();
  await expect(output).toHaveAttribute("data-light-state", "low");
});


test("Counter explains its controls and numeric edits preserve the typed value", async ({ page }, info) => {
  await page.addInitScript(() => { localStorage.clear(); localStorage.setItem("forge:locale", "en"); localStorage.setItem("forge:theme", "light"); });
  await page.goto("/#/");
  await page.locator(".cs-home-hero").getByRole("button", { name: "New circuit", exact: true }).click();
  await visibleParts(page).getByRole("button", { name: "All parts", exact: true }).click();
  const catalog = page.getByRole("dialog", { name: "All parts", exact: true });
  await catalog.getByRole("searchbox").fill("counter");
  await catalog.getByRole("button", { name: "Counter", exact: true }).click();
  const canvas = page.locator("svg.canvas");
  const box = (await canvas.boundingBox())!;
  await canvas.click({ position: { x: box.width * 0.4, y: box.height * 0.35 } });
  const inspector = page.locator(".cs-part-inspector");
  await expect(inspector.getByText("Input · 1 bit · Unconnected → 1", { exact: true })).toBeVisible();
  await expect(inspector.getByText("Input · 1 bit · Unconnected → 0", { exact: true })).toBeVisible();
  await expect(inspector.getByText("Input · 1 bit · Clock edge: 0 → 1", { exact: true })).toBeVisible();
  await inspector.getByRole("button", { name: "Custom", exact: true }).click();
  const bits = inspector.getByRole("textbox", { name: "Bits", exact: true });
  await bits.fill("12");
  await inspector.getByRole("button", { name: "Bits +", exact: true }).click();
  await expect(bits).toHaveValue("13");
  await expect(inspector.getByText("Output · 13 bits", { exact: true })).toBeVisible();
  await page.mouse.move(400, 80);
  await page.screenshot({ animations: "disabled", path: resolve(info.config.rootDir, `../../../docs/release-evidence/images/forge-component-controls-${info.project.name}.png`) });
});
