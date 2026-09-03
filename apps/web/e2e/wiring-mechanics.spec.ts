import { expect, test } from "@playwright/test";
import { openBlankProject, placePartAtWorld, primaryShortcut } from "./helpers";

test("creates a wire from the keyboard and persists its undoable net name", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "covered once; viewport mechanics have a separate matrix",
  );
  const { studio } = await openBlankProject(page);
  // Receiver first characterizes that component order is not treated as electrical direction.
  await placePartAtWorld(page, "C-OUTPUT", 540, 300);
  await placePartAtWorld(page, "C-INPUT", 260, 300);
  await studio.focus();
  await primaryShortcut(page, "a");
  await page.locator('[data-dock-tool="wire"]').click();
  await studio.focus();
  await page.keyboard.press("Enter");
  await expect(studio).toHaveAttribute("data-wire-count", "1");

  await page.locator("[data-dock-open-parts]").click();
  await page.locator('[data-left-panel="layers"]').click();
  const net = page.locator('[data-object-net-source="wire"]').first();
  await expect(net).toBeVisible();
  await net.click();
  await expect
    .poll(() => studio.getAttribute("data-wire-ids"))
    .not.toBe("[]");
  await page.locator("[data-zoom-reset]").click();
  const originalPoints = await studio.getAttribute("data-selected-wire-points");
  const handle = page.locator("[data-wire-reroute-handle]").first();
  await expect(handle).toBeVisible();
  let beforePan = await handle.boundingBox();
  await expect
    .poll(async () => {
      beforePan = await handle.boundingBox();
      return beforePan !== null;
    })
    .toBe(true);
  const canvasBox = await page.locator("canvas.circuit-canvas").boundingBox();
  expect(canvasBox).not.toBeNull();
  await page.mouse.move(canvasBox!.x + canvasBox!.width / 2, canvasBox!.y + canvasBox!.height / 2);
  await page.mouse.down({ button: "middle" });
  await page.mouse.move(
    canvasBox!.x + canvasBox!.width / 2 + 56,
    canvasBox!.y + canvasBox!.height / 2,
  );
  await page.mouse.up({ button: "middle" });
  await expect.poll(async () => (await handle.boundingBox())?.x).toBeCloseTo(beforePan!.x + 56, 0);
  const box = await handle.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2 + 48, { steps: 4 });
  await page.mouse.up();
  await expect
    .poll(() => studio.getAttribute("data-selected-wire-points"))
    .not.toBe(originalPoints);
  const reroutedPoints = await studio.getAttribute("data-selected-wire-points");
  await studio.focus();
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-selected-wire-points", originalPoints!);
  await primaryShortcut(page, "Shift+z");
  await expect(studio).toHaveAttribute("data-selected-wire-points", reroutedPoints!);

  await studio.focus();
  await page.keyboard.press("n");
  const dialog = page.getByRole("dialog", { name: "Net name" });
  await expect(dialog).toBeVisible();
  await dialog.getByLabel("Net name").fill("result_bus");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(net).toContainText("result_bus");

  await studio.focus();
  await primaryShortcut(page, "z");
  await expect(net).not.toContainText("result_bus");
  await primaryShortcut(page, "Shift+z");
  await expect(net).toContainText("result_bus");

  await studio.focus();
  await page.keyboard.press("j");
  await expect(studio).toHaveAttribute("data-junction-count", "1");
  await page.locator("[data-zoom-reset]").click();
  const junctionIds = await studio.getAttribute("data-junction-ids");
  expect(JSON.parse(junctionIds ?? "[]")).toHaveLength(1);
  const originalJunctionPosition = await studio.getAttribute("data-junction-positions");
  const screenJunction = JSON.parse(
    (await studio.getAttribute("data-junction-screen-positions")) ?? "[]",
  )[0] as { x: number; y: number } | undefined;
  expect(screenJunction).toBeDefined();
  const junctionCanvas = await page.locator("canvas.circuit-canvas").boundingBox();
  expect(junctionCanvas).not.toBeNull();
  await page.mouse.move(
    junctionCanvas!.x + screenJunction!.x,
    junctionCanvas!.y + screenJunction!.y,
  );
  await page.mouse.down();
  await expect(studio).toHaveAttribute("data-drag-kind", "junction");
  await page.mouse.move(
    junctionCanvas!.x + screenJunction!.x + 36,
    junctionCanvas!.y + screenJunction!.y + 24,
    { steps: 3 },
  );
  await page.mouse.up();
  await expect
    .poll(() => studio.getAttribute("data-junction-positions"))
    .not.toBe(originalJunctionPosition);
  const movedJunctionPosition = await studio.getAttribute("data-junction-positions");
  await studio.focus();
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-junction-positions", originalJunctionPosition!);
  await primaryShortcut(page, "Shift+z");
  await expect(studio).toHaveAttribute("data-junction-positions", movedJunctionPosition!);

  const revision = await studio.getAttribute("data-document-revision");
  expect(revision).not.toBeNull();
  await expect(studio).toHaveAttribute("data-persisted-revision", revision!);
  await page.reload();
  await page.locator("[data-dock-open-parts]").click();
  await page.locator('[data-left-panel="layers"]').click();
  await expect(page.locator('[data-object-net-source="wire"]').first()).toContainText("result_bus");
  await expect(page.locator("[data-junction-count]")).toHaveAttribute("data-junction-count", "1");
});
