import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openBlankProject } from "./helpers";

test("keeps the canvas and controls usable at effective 200% zoom", async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "zoom is covered once on the stable desktop viewport",
  );

  const { studio, canvas } = await openBlankProject(page, { reducedMotion: true });
  await page.locator("html").evaluate((element) => {
    element.style.zoom = "2";
  });
  await expect
    .poll(() => page.locator("html").evaluate((element) => getComputedStyle(element).zoom))
    .toBe("2");

  const viewport = page.viewportSize();
  if (!viewport) throw new Error("Playwright viewport is unavailable");
  const board = page.locator("[data-board-surface]");
  const boardBounds = await board.boundingBox();
  const canvasBounds = await canvas.boundingBox();
  if (!boardBounds || !canvasBounds) throw new Error("Zoomed board or canvas has no layout bounds");
  expect(boardBounds.width).toBeGreaterThan(0);
  expect(boardBounds.height).toBeGreaterThan(0);
  expect(canvasBounds.x).toBeGreaterThanOrEqual(boardBounds.x - 1);
  expect(canvasBounds.y).toBeGreaterThanOrEqual(boardBounds.y - 1);
  expect(canvasBounds.x + canvasBounds.width).toBeLessThanOrEqual(
    boardBounds.x + boardBounds.width + 1,
  );
  expect(canvasBounds.y + canvasBounds.height).toBeLessThanOrEqual(
    boardBounds.y + boardBounds.height + 1,
  );

  const chromeBounds = await page
    .locator("[data-canvas-tool-dock], .cs-studio-top header")
    .evaluateAll((elements) =>
      elements.map((element) => {
        const rect = element.getBoundingClientRect();
        return { left: rect.left, right: rect.right, top: rect.top, bottom: rect.bottom };
      }),
    );
  for (const bounds of chromeBounds) {
    expect(bounds.left).toBeGreaterThanOrEqual(-1);
    expect(bounds.right).toBeLessThanOrEqual(viewport.width + 1);
    expect(bounds.top).toBeGreaterThanOrEqual(-1);
    expect(bounds.bottom).toBeLessThanOrEqual(viewport.height + 1);
  }

  const overflow = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
  }));
  expect(overflow.width).toBeLessThanOrEqual(overflow.viewport + 1);

  const accessibility = await new AxeBuilder({ page }).include(".cs-studio").analyze();
  await testInfo.attach("zoom-axe-report", {
    body: Buffer.from(JSON.stringify(accessibility, null, 2)),
    contentType: "application/json",
  });
  expect(accessibility.violations.map(({ id }) => id)).toEqual([]);

  await page.locator("html").evaluate((element) => {
    element.style.zoom = "";
  });
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
});
