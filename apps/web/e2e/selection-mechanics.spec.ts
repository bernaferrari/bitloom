import { expect, test, type Locator } from "@playwright/test";
import { openBlankProject, placePartAtWorld, primaryShortcut } from "./helpers";

async function waitForCameraToSettle(studio: Locator) {
  let previous = "";
  let stableSamples = 0;
  await expect
    .poll(
      async () => {
        const camera = (await studio.getAttribute("data-camera")) ?? "";
        if (camera && camera === previous) stableSamples += 1;
        else {
          previous = camera;
          stableSamples = 0;
        }
        return stableSamples;
      },
      { interval: 50, timeout: 5_000 },
    )
    .toBeGreaterThanOrEqual(3);
}

test("duplicates by Alt-drag as one undo unit and exposes precise context actions", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "pointer mechanics are covered once at a deterministic desktop canvas size",
  );
  const { studio, canvas } = await openBlankProject(page);
  await placePartAtWorld(page, "C-NOT", 420, 300);
  // Hydration fits the board with an animated camera. Wait for its observable
  // state to stop changing before projecting the toolbar into native input.
  await waitForCameraToSettle(studio);
  await page.locator('[data-dock-tool="select"]').click();
  await page.locator("[data-dock-open-parts]").click();
  await page.locator('[data-left-panel="layers"]').click();
  await page.locator("[data-object-component]").first().click();
  await expect(studio).toHaveAttribute("data-selection-count", "1");
  const bounds = await canvas.boundingBox();
  if (!bounds) throw new Error("Canvas has no layout bounds");
  const toolbarPosition = await page.locator(".cs-sel-toolbar").evaluate((toolbar) => ({
    x: Number.parseFloat((toolbar as HTMLElement).style.left),
    y: Number.parseFloat((toolbar as HTMLElement).style.top) + 62,
  }));

  await page.keyboard.down("Alt");
  await page.mouse.move(bounds.x + toolbarPosition.x, bounds.y + toolbarPosition.y);
  await page.mouse.down();
  await expect(studio).toHaveAttribute("data-drag-kind", "move");
  await page.mouse.move(bounds.x + toolbarPosition.x + 120, bounds.y + toolbarPosition.y + 60, {
    steps: 4,
  });
  await page.mouse.up();
  await page.keyboard.up("Alt");
  await expect(studio).toHaveAttribute("data-component-count", "2");

  await studio.focus();
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-component-count", "1");
  await primaryShortcut(page, "Shift+z");
  await expect(studio).toHaveAttribute("data-component-count", "2");
  await primaryShortcut(page, "c");
  await primaryShortcut(page, "v");
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-component-count", "2");

  await placePartAtWorld(page, "C-AND", 720, 420);
  await placePartAtWorld(page, "C-OR", 900, 520);
  await studio.focus();
  await primaryShortcut(page, "a");
  await expect(studio).toHaveAttribute("data-selection-count", "4");
  const contextPoint = {
    x: Math.max(320, bounds.width - 440),
    y: Math.max(240, bounds.height - 160),
  };
  await canvas.click({ button: "right", position: contextPoint });

  const contextMenuSurface = page.locator("[data-selection-context-menu]");
  await expect(contextMenuSurface).toBeVisible();
  const menu = page.getByRole("menu", { name: "Selection actions" });
  await expect(menu.getByRole("menuitem", { name: "Align left" })).toBeVisible();
  await expect(menu.getByRole("menuitem", { name: "Distribute horizontally" })).toBeVisible();
  // Solid icon components mount after the menu shell; wait for the complete
  // visual affordance before taking a pixel baseline.
  await expect(menu.locator("svg")).toHaveCount(9);
  await expect(menu).toHaveScreenshot("selection-context-menu.png", {
    animations: "disabled",
    caret: "hide",
    maxDiffPixelRatio: 0.01,
  });
  const revision = await studio.getAttribute("data-document-revision");
  expect(revision).not.toBeNull();
  await menu.getByRole("menuitem", { name: "Distribute horizontally" }).click();
  await expect(studio).not.toHaveAttribute("data-document-revision", revision!);
  await expect(canvas).toBeFocused();

  await canvas.click({ button: "right", position: contextPoint });
  await menu.getByRole("menuitem", { name: "Zoom to selection" }).click();
  await expect(canvas).toBeFocused();
});
