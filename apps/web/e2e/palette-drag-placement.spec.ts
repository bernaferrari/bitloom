import { expect, test, type Locator, type Page } from "@playwright/test";
import { captureBrowserErrors, openBlankProject } from "./helpers";

async function ensurePaletteOpen(page: Page) {
  const palette = page.locator("[data-asset-palette]");
  if (await palette.isVisible()) return palette;
  const inspector = page.locator("[data-studio-right-panel]");
  if (await inspector.isVisible()) {
    await inspector.getByRole("button", { name: /Collapse|Recolher/i }).click();
  }
  await page.locator("[data-dock-open-parts]").click();
  await expect(palette).toBeVisible();
  return palette;
}

async function dragPartToCanvas(
  page: Page,
  source: Locator,
  canvas: Locator,
  x: number,
  y: number,
) {
  const sourceBox = await source.boundingBox();
  const canvasBox = await canvas.boundingBox();
  expect(sourceBox).not.toBeNull();
  expect(canvasBox).not.toBeNull();
  const sourceX = sourceBox!.x + sourceBox!.width / 2;
  const sourceY = sourceBox!.y + sourceBox!.height / 2;
  await page.mouse.move(sourceX, sourceY);
  await page.mouse.down();
  await page.mouse.move(sourceX + 16, sourceY, { steps: 4 });
  await expect(page.locator("[data-palette-drag-preview]")).toBeVisible();
  await page.mouse.move(canvasBox!.x + x, canvasBox!.y + y, { steps: 12 });
  await page.mouse.up();
  await expect(page.locator("[data-palette-drag-preview]")).toBeHidden();
}

test("palette drag places at the released board point and opens Properties", async ({ page }) => {
  const assertNoBrowserErrors = await captureBrowserErrors(page);
  const { studio, canvas } = await openBlankProject(page);
  await ensurePaletteOpen(page);

  await dragPartToCanvas(page, page.locator('[data-place-id="C-INPUT"]').first(), canvas, 420, 310);
  await expect(studio).toHaveAttribute("data-component-count", "1");
  await expect(studio).toHaveAttribute("data-selection-count", "1");
  await expect(page.locator("[data-props-label]")).toBeVisible();

  await ensurePaletteOpen(page);
  await page.locator("[data-palette-search]").fill("C-OUTPUT");
  await dragPartToCanvas(
    page,
    page.locator('[data-place-id="C-OUTPUT"]').first(),
    canvas,
    610,
    390,
  );
  await expect(studio).toHaveAttribute("data-component-count", "2");
  await expect(studio).toHaveAttribute("data-selection-count", "1");

  const placed = JSON.parse((await studio.getAttribute("data-observed-values")) ?? "[]") as Array<{
    typeId?: string;
  }>;
  expect(placed.some((component) => component.typeId === "C-INPUT")).toBe(true);
  expect(placed.some((component) => component.typeId === "C-OUTPUT")).toBe(true);
  const scenePositions = await page.evaluate(() => {
    const snapshot = (
      window as typeof window & {
        __csDebugBoard?: () => { sceneComps?: Array<{ x?: number; y?: number }> };
      }
    ).__csDebugBoard?.();
    return (snapshot?.sceneComps ?? []).map(({ x, y }) => `${x},${y}`);
  });
  expect(new Set(scenePositions).size).toBe(2);
  await assertNoBrowserErrors();
});
