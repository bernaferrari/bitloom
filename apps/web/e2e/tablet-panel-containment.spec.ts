import { expect, test } from "@playwright/test";
import { openBlankProject } from "./helpers";

test("tablet parts search and Share keep the board and rail aligned", async ({
  page,
  viewport,
}) => {
  test.skip(!viewport || viewport.width <= 640 || viewport.width > 1024, "Tablet rail layout");
  const { studio, canvas } = await openBlankProject(page, { reducedMotion: true });
  await page.getByRole("button", { name: "Place starter circuit", exact: true }).click();
  await page.locator("[data-dock-open-parts]").click();
  const search = page.locator("[data-palette-search]");
  await search.fill("NOT");
  await search.press("Enter");
  await canvas.press("Escape");
  await page.locator("[data-open-share]").click();
  await expect(page.locator("[data-share-card]")).toBeVisible();
  await expect(page.locator("[data-studio-left-panel]")).toHaveCount(0);

  const board = page.locator(".cs-studio-canvas");
  const rail = page.locator("[data-studio-right-panel]");
  const header = page.locator(".cs-studio-top");
  await expect.poll(() => studio.evaluate((element) => element.scrollLeft)).toBe(0);
  await expect
    .poll(async () => {
      const [workspace, commandBar, canvasArea, panel] = await Promise.all([
        studio.boundingBox(),
        header.boundingBox(),
        board.boundingBox(),
        rail.boundingBox(),
      ]);
      if (!workspace || !commandBar || !canvasArea || !panel) return Infinity;
      return Math.max(
        Math.abs(commandBar.x - workspace.x),
        Math.abs(commandBar.width - workspace.width),
        Math.abs(canvasArea.x - workspace.x),
        Math.abs(canvasArea.x + canvasArea.width - panel.x),
        Math.abs(panel.x + panel.width - workspace.x - workspace.width),
        Math.abs(panel.y - commandBar.y - commandBar.height),
      );
    })
    .toBeLessThanOrEqual(1);
});
