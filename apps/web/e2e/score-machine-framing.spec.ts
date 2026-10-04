import { expect, test } from "@playwright/test";
import type { ProjectDocument } from "@signal-foundry/project-model";
import { captureBrowserErrors, dismissWelcome } from "./helpers";

test("the initial Score Machine clock port is visible and directly wireable", async ({
  page,
}, testInfo) => {
  const assertNoErrors = await captureBrowserErrors(page);
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  await page.reload();
  await dismissWelcome(page);
  await page.locator("[data-home-score-machine]").click();
  const studio = page.locator("[data-component-count]");
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(studio).toHaveAttribute("data-component-count", "5");
  await expect(studio).toHaveAttribute("data-document-persisted", "true");
  await expect(page.locator("[data-seq-coach]")).toBeVisible();
  await expect(page.locator("[data-play-machine-journey]")).not.toHaveAttribute("open");
  const clockId = await page.evaluate(() => {
    const projectId = new URL(location.href).pathname.split("/").at(-1)!;
    const project: ProjectDocument = JSON.parse(
      localStorage.getItem("circuit-studio.m0.projects")!,
    )[projectId];
    return project.circuitDocuments[project.activeCircuitId!]!.components.find(
      (component) => component.typeId === "C-INPUT" && component.properties.label === "CLK",
    )?.id as string | undefined;
  });
  expect(clockId).toBeDefined();
  // Observe the automatic camera motion; the test never invokes Fit or changes
  // motion preferences to repair the initial view on the player's behalf.
  let previousCamera: string | null = null;
  let stableFrames = 0;
  await expect
    .poll(
      async () => {
        const current = await studio.getAttribute("data-camera");
        stableFrames = current && current === previousCamera ? stableFrames + 1 : 0;
        previousCamera = current;
        return stableFrames;
      },
      { intervals: [50], timeout: 5_000 },
    )
    .toBeGreaterThanOrEqual(3);
  const pins = JSON.parse((await studio.getAttribute("data-pin-screen-positions"))!) as Array<{
    componentId: string;
    pinId: string;
    x: number;
    y: number;
  }>;
  const clock = pins.find((pin) => pin.componentId === clockId && pin.pinId === "y");
  expect(clock).toBeDefined();
  const canvas = page.locator("canvas.circuit-canvas");
  const box = (await canvas.boundingBox())!;
  const point = { x: box.x + clock!.x, y: box.y + clock!.y };
  const viewport = page.viewportSize()!;
  expect(point.x).toBeGreaterThan(22);
  expect(point.x).toBeLessThan(viewport.width - 22);
  expect(point.y).toBeGreaterThan(22);
  expect(point.y).toBeLessThan(viewport.height - 22);
  const unobscured = await page.evaluate(({ x, y }) => {
    const board = document.querySelector("canvas.circuit-canvas");
    return [
      [0, 0],
      [-20, 0],
      [20, 0],
      [0, -20],
      [0, 20],
    ].every(([dx, dy]) => document.elementFromPoint(x + dx!, y + dy!) === board);
  }, point);
  expect(unobscured).toBe(true);
  await page.locator('[data-dock-tool="select"]').click();
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await expect(studio).toHaveAttribute("data-wire-gesture", "direct");
  await expect(studio).not.toHaveAttribute("data-wire-origin", "");
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(studio).toHaveAttribute("data-wire-count", "0");
  await page.screenshot({ path: testInfo.outputPath("score-machine-initial-board.png") });
  await assertNoErrors();
});
