import { expect, test, type Locator, type Page } from "@playwright/test";
import { openBlankProject, placePartAtWorld, primaryShortcut } from "./helpers";

type PinScreenPosition = Readonly<{
  componentId: string;
  pinId: string;
  dir: "in" | "out" | "inout";
  worldX: number;
  worldY: number;
  x: number;
  y: number;
}>;

async function pins(studio: Locator): Promise<PinScreenPosition[]> {
  return JSON.parse(
    (await studio.getAttribute("data-pin-screen-positions")) ?? "[]",
  ) as PinScreenPosition[];
}

async function componentIds(studio: Locator): Promise<string[]> {
  return JSON.parse((await studio.getAttribute("data-component-ids")) ?? "[]") as string[];
}

async function waitForCameraToSettle(studio: Locator): Promise<void> {
  let previous: string | null = null;
  let stableSamples = 0;
  await expect
    .poll(
      async () => {
        const camera = await studio.getAttribute("data-camera");
        stableSamples = camera && camera === previous ? stableSamples + 1 : 0;
        previous = camera;
        return stableSamples;
      },
      { intervals: [50], timeout: 5_000 },
    )
    .toBeGreaterThanOrEqual(3);
}

async function canvasPoint(
  page: Page,
  canvas: Locator,
  pin: PinScreenPosition,
): Promise<{ x: number; y: number }> {
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  return { x: box!.x + pin.x, y: box!.y + pin.y };
}

test("direct pin drag magnetizes, commits, cancels, explains invalid targets, and remains undoable", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "the gesture contract is gated once at the deterministic desktop viewport",
  );
  test.setTimeout(90_000);

  const { studio, canvas } = await openBlankProject(page, { reducedMotion: true });
  await placePartAtWorld(page, "C-INPUT", 280, 320);
  await placePartAtWorld(page, "C-OUTPUT", 600, 320);
  await expect(page.locator("[data-zoom-reset]")).toHaveText(/^\d+%$/);
  await page.locator("[data-zoom-reset]").click();
  await expect(page.locator("[data-zoom-reset]")).toHaveText("100%");
  const [inputId, outputId] = await componentIds(studio);
  expect(inputId).toBeDefined();
  expect(outputId).toBeDefined();
  const currentPins = await pins(studio);
  const source = currentPins.find(
    (pin) => pin.componentId === inputId && pin.pinId === "y" && pin.dir === "out",
  );
  const target = currentPins.find(
    (pin) => pin.componentId === outputId && pin.pinId === "a" && pin.dir === "in",
  );
  expect(source).toBeDefined();
  expect(target).toBeDefined();
  const sourcePoint = await canvasPoint(page, canvas, source!);
  const targetPoint = await canvasPoint(page, canvas, target!);

  // Lock the event-ownership seam independently of the gesture. Captured
  // pointer movement and ordinary movement must reach the same canvas-owned
  // native listener before magnetic validation can run.
  const cursorBeforeMove = await studio.getAttribute("data-cursor-world");
  await canvas.dispatchEvent("pointermove", {
    pointerId: 77,
    pointerType: "mouse",
    clientX: targetPoint.x,
    clientY: targetPoint.y,
  });
  await expect(studio).not.toHaveAttribute("data-cursor-world", cursorBeforeMove ?? "");

  await expect(studio).toHaveAttribute("data-tool", "select");
  // Browser/OS interruption over a valid target must not commit a connection.
  await page.mouse.move(sourcePoint.x, sourcePoint.y);
  await page.mouse.down();
  await page.mouse.move(targetPoint.x, targetPoint.y, { steps: 8 });
  await expect(studio).toHaveAttribute("data-wire-preview-valid", "true");
  await canvas.dispatchEvent("pointercancel", { pointerId: 1, pointerType: "mouse" });
  await page.mouse.up();
  await expect(studio).toHaveAttribute("data-wire-count", "0");
  await expect(studio).toHaveAttribute("data-wire-gesture", "idle");

  // Switching apps is another interruption, not a hidden release/commit.
  await page.mouse.move(sourcePoint.x, sourcePoint.y);
  await page.mouse.down();
  await page.mouse.move(targetPoint.x, targetPoint.y, { steps: 4 });
  await expect(studio).toHaveAttribute("data-wire-preview-valid", "true");
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await page.mouse.up();
  await expect(studio).toHaveAttribute("data-wire-count", "0");
  await expect(studio).toHaveAttribute("data-wire-gesture", "idle");

  await page.mouse.move(sourcePoint.x, sourcePoint.y);
  await page.mouse.down();
  await expect(studio).toHaveAttribute("data-wire-gesture", "direct");
  await expect(studio).toHaveAttribute("data-wire-active", "true");
  await expect(studio).not.toHaveAttribute("data-wire-origin", "");
  // The invisible target is larger than the rendered dot (its exact geometry
  // is unit-gated); this browser leg proves the visible magnet and real commit.
  await page.mouse.move(targetPoint.x, targetPoint.y, { steps: 8 });
  await expect(studio).toHaveAttribute("data-wire-preview-valid", "true");
  await expect(page.locator("[data-wire-connection-hint]")).toHaveClass(/is-valid/);
  await page.screenshot({ path: testInfo.outputPath("direct-wire-valid-target.png") });
  await page.mouse.up();

  await expect(studio).toHaveAttribute("data-wire-count", "1");
  await expect(studio).toHaveAttribute("data-wire-gesture", "idle");
  await expect(studio).toHaveAttribute("data-wire-active", "false");
  await expect(studio).toHaveAttribute("data-tool", "select");

  // Moving a connected source must stretch its wire, not leave dead copper.
  await page.mouse.move(sourcePoint.x - 14, sourcePoint.y);
  await page.mouse.down();
  await page.mouse.move(sourcePoint.x + 34, sourcePoint.y - 80, { steps: 8 });
  await page.mouse.up();
  const movedSource = (await pins(studio)).find((pin) => pin.componentId === inputId)!;
  expect(movedSource.worldY).not.toBe(source!.worldY);
  await page.mouse.click(targetPoint.x - 40, targetPoint.y);
  await expect
    .poll(async () =>
      JSON.parse((await studio.getAttribute("data-selected-wire-points")) ?? "[]").slice(0, 2),
    )
    .toEqual([movedSource.worldX, movedSource.worldY]);
  await page.screenshot({ path: testInfo.outputPath("connected-source-moved.png") });
  await studio.focus();
  await primaryShortcut(page, "z");
  await expect
    .poll(async () => (await pins(studio)).find((pin) => pin.componentId === inputId)?.worldY)
    .toBe(source!.worldY);
  await studio.focus();
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-wire-count", "0");

  // Empty release cancels instead of leaving a hidden click-click draft.
  await page.mouse.move(sourcePoint.x, sourcePoint.y);
  await page.mouse.down();
  await page.mouse.move(sourcePoint.x + 100, sourcePoint.y + 100, { steps: 4 });
  await page.mouse.up();
  await expect(studio).toHaveAttribute("data-wire-count", "0");
  await expect(studio).toHaveAttribute("data-wire-gesture", "idle");
  await expect(studio).toHaveAttribute("data-wire-active", "false");

  // Output-to-output is rejected; the invalid hint remains readable after the
  // release instead of looking like a committed wire.
  await placePartAtWorld(page, "C-INPUT", 460, 500);
  const idsAfterInvalidPart = await componentIds(studio);
  const invalidId = idsAfterInvalidPart.at(-1);
  const invalidPin = (await pins(studio)).find(
    (pin) => pin.componentId === invalidId && pin.pinId === "y" && pin.dir === "out",
  );
  expect(invalidPin).toBeDefined();
  const invalidPoint = await canvasPoint(page, canvas, invalidPin!);
  await page.mouse.move(sourcePoint.x, sourcePoint.y);
  await page.mouse.down();
  await page.mouse.move(invalidPoint.x, invalidPoint.y, { steps: 8 });
  await expect(studio).toHaveAttribute("data-wire-preview-valid", "false");
  await expect(studio).not.toHaveAttribute("data-wire-preview-reason", "");
  await page.mouse.up();
  await expect(studio).toHaveAttribute("data-wire-count", "0");
  await expect(studio).toHaveAttribute("data-wire-gesture", "idle");
  await expect(page.locator("[data-wire-connection-hint]")).toHaveClass(/is-invalid/);
  await expect(page.locator("[data-wire-connection-hint]")).not.toHaveText("");
  await page.screenshot({ path: testInfo.outputPath("direct-wire-invalid-target.png") });

  // Escape cancels the active direct gesture, while classic click-click remains
  // available through the wire tool.
  await page.mouse.move(sourcePoint.x, sourcePoint.y);
  await page.mouse.down();
  await page.mouse.move(sourcePoint.x + 80, sourcePoint.y - 40, { steps: 3 });
  await page.keyboard.press("Escape");
  await expect(studio).toHaveAttribute("data-wire-gesture", "idle");
  await expect(studio).toHaveAttribute("data-wire-active", "false");
  await page.mouse.up();

  await page.locator('[data-dock-tool="wire"]').click();
  await canvas.click({ position: { x: source!.x, y: source!.y } });
  await canvas.click({ position: { x: target!.x, y: target!.y } });
  await expect(studio).toHaveAttribute("data-wire-count", "1");
  await studio.focus();
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-wire-count", "0");
});

test("touch wiring uses the full 44px pin target", async ({ page }, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-800x1280",
    "the coarse-pointer contract is gated at the touch viewport",
  );

  const { studio, canvas } = await openBlankProject(page);
  await placePartAtWorld(page, "C-INPUT", 220, 320);
  await placePartAtWorld(page, "C-OUTPUT", 480, 320);
  // Initial board framing animates the camera. Project touch coordinates only
  // after its observable position settles, so the 20px offset is from the pin.
  await waitForCameraToSettle(studio);
  const [inputId, outputId] = await componentIds(studio);
  const currentPins = await pins(studio);
  const source = currentPins.find(
    (pin) => pin.componentId === inputId && pin.pinId === "y" && pin.dir === "out",
  );
  const target = currentPins.find(
    (pin) => pin.componentId === outputId && pin.pinId === "a" && pin.dir === "in",
  );
  expect(source).toBeDefined();
  expect(target).toBeDefined();
  const sourcePoint = await canvasPoint(page, canvas, source!);
  const targetPoint = await canvasPoint(page, canvas, target!);
  const pointerId = 41;

  // Start 20px from the visual source pin: inside the 22px touch radius, but
  // outside the compact dot itself. The release uses the visible destination.
  await canvas.dispatchEvent("pointerdown", {
    pointerId,
    pointerType: "touch",
    button: 0,
    buttons: 1,
    clientX: sourcePoint.x + 20,
    clientY: sourcePoint.y,
  });
  await expect(studio).toHaveAttribute("data-wire-gesture", "direct");
  await canvas.dispatchEvent("pointermove", {
    pointerId,
    pointerType: "touch",
    buttons: 1,
    clientX: targetPoint.x,
    clientY: targetPoint.y,
  });
  await expect(studio).toHaveAttribute("data-wire-preview-valid", "true");
  await canvas.dispatchEvent("pointerup", {
    pointerId,
    pointerType: "touch",
    button: 0,
    buttons: 0,
    clientX: targetPoint.x,
    clientY: targetPoint.y,
  });
  await expect(studio).toHaveAttribute("data-wire-count", "1");
  await expect(studio).toHaveAttribute("data-wire-gesture", "idle");
});
