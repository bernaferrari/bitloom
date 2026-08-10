import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openBlankProject } from "./helpers";

test("boots with reduced motion and records viewport accessibility", async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const { studio, canvas } = await openBlankProject(page, { reducedMotion: true });
  await expect(studio).toHaveAttribute("data-reduce-motion", "true");
  await expect(page.locator("[data-studio-crash]")).toHaveCount(0);

  const viewport = page.viewportSize();
  if (!viewport) throw new Error("Playwright viewport is unavailable");
  const board = page.locator("[data-board-surface]");
  const boardBounds = await board.boundingBox();
  const canvasBounds = await canvas.boundingBox();
  if (!boardBounds || !canvasBounds) throw new Error("Board or canvas has no layout bounds");
  const boardAreaRatio = (boardBounds.width * boardBounds.height) / (viewport.width * viewport.height);
  expect(boardAreaRatio).toBeGreaterThanOrEqual(viewport.width <= 1024 ? 0.7 : 0.6);
  expect(Math.abs(canvasBounds.width - boardBounds.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(canvasBounds.height - boardBounds.height)).toBeLessThanOrEqual(1);

  if (viewport.width <= 1024) {
    await expect(studio).toHaveAttribute("data-compact-shell", "true");
    await expect(page.locator(".cs-studio-left, .cs-studio-right")).toHaveCount(0);
    await expect(page.locator(".cs-lens-bar")).toBeHidden();
    await expect(page.locator("[data-primary-next], [data-gamepad-hint]")).toHaveCount(0);
    const toolbarChildren = await page.locator(".cs-studio-top header").evaluate((header) =>
      Array.from(header.children)
        .filter((child) => getComputedStyle(child).display !== "none")
        .map((child) => child.getBoundingClientRect().toJSON()),
    );
    for (let index = 1; index < toolbarChildren.length; index += 1) {
      expect(toolbarChildren[index]!.left).toBeGreaterThanOrEqual(toolbarChildren[index - 1]!.right);
    }
  }

  const boardPixels = await board.screenshot({ animations: "disabled" });
  expect(boardPixels.byteLength).toBeGreaterThan(2_000);
  const boardPaint = await board.evaluate((element) => {
    const style = getComputedStyle(element);
    return { backgroundColor: style.backgroundColor, backgroundImage: style.backgroundImage };
  });
  expect(boardPaint.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  expect(boardPaint.backgroundImage).not.toBe("none");
  const gridSpan = await canvas.evaluate((element) => {
    const context = element.getContext("2d");
    if (!context) return { left: 0, right: 0 };
    const distinctInBand = (startX: number, endX: number) => {
      const colors = new Set<string>();
      const yStep = Math.max(1, Math.floor(element.height / 80));
      const xStep = Math.max(1, Math.floor((endX - startX) / 80));
      for (let y = 0; y < element.height; y += yStep) {
        for (let x = startX; x < endX; x += xStep) {
          colors.add(Array.from(context.getImageData(x, y, 1, 1).data).join(","));
        }
      }
      return colors.size;
    };
    return {
      left: distinctInBand(0, Math.floor(element.width * 0.2)),
      right: distinctInBand(Math.floor(element.width * 0.8), element.width),
    };
  });
  expect(gridSpan.left).toBeGreaterThan(1);
  expect(gridSpan.right).toBeGreaterThan(1);

  const accessibility = await new AxeBuilder({ page }).analyze();
  await testInfo.attach("axe-report", {
    body: Buffer.from(JSON.stringify(accessibility, null, 2)),
    contentType: "application/json",
  });
  expect(accessibility.violations.map(({ id }) => id)).toEqual([]);
  await expect(page).toHaveScreenshot("studio-shell.png", {
    animations: "disabled",
    caret: "hide",
    maxDiffPixelRatio: 0.01,
  });
  await testInfo.attach("studio-screenshot", {
    body: await page.screenshot({ fullPage: true }),
    contentType: "image/png",
  });
});
