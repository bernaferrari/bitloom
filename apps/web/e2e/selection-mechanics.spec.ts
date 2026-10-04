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
      { intervals: [50], timeout: 5_000 },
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
  // The toolbar stays inside the viewport and need not be centered above a
  // small part. Target the real NOT body between its two rendered pins.
  const bodyPosition = await studio.evaluate((root) => {
    const pins = JSON.parse(root.getAttribute("data-pin-screen-positions") ?? "[]") as {
      x: number;
      y: number;
    }[];
    if (pins.length !== 2) throw new Error("The NOT must expose both rendered pins");
    return { x: (pins[0]!.x + pins[1]!.x) / 2, y: (pins[0]!.y + pins[1]!.y) / 2 };
  });

  await page.keyboard.down("Alt");
  await page.mouse.move(bounds.x + bodyPosition.x, bounds.y + bodyPosition.y);
  await page.mouse.down();
  await expect(studio).toHaveAttribute("data-drag-kind", "move");
  await page.mouse.move(bounds.x + bodyPosition.x + 120, bounds.y + bodyPosition.y + 60, {
    steps: 4,
  });
  await canvas.dispatchEvent("pointercancel", { pointerId: 1, pointerType: "mouse" });
  await expect(studio).toHaveAttribute("data-drag-kind", "");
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
  // Delete is reversible as one action, and the restored document survives reload.
  const ids = await studio.getAttribute("data-component-ids");
  await page.keyboard.press("Delete");
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-component-count", "4");
  await expect(studio).toHaveAttribute("data-component-ids", ids!);
  await primaryShortcut(page, "Shift+z");
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-component-count", "4");
  await expect(studio).toHaveAttribute("data-document-persisted", "true");
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(studio).toHaveAttribute("data-component-ids", ids!);
});
