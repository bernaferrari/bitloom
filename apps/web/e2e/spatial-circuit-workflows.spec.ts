import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { captureBrowserErrors, openBlankProject, primaryShortcut } from "./helpers";

async function switchView(page: Page, mode: "2d" | "2.5d" | "3d") {
  await page.locator(`[data-view-mode="${mode}"]`).click();
  await expect(page.locator("[data-component-count]")).toHaveAttribute("data-projection", mode);
  if (mode !== "2d")
    await expect(page.locator("[data-spatial-workspace]")).toHaveAttribute(
      "data-spatial-mode",
      mode,
    );
}

async function projectedPins(page: Page) {
  const workspace = page.locator("[data-spatial-workspace]");
  await expect
    .poll(
      async () =>
        JSON.parse((await workspace.getAttribute("data-spatial-pin-positions")) ?? "[]").length,
    )
    .toBeGreaterThan(0);
  return JSON.parse((await workspace.getAttribute("data-spatial-pin-positions"))!) as {
    componentId: string;
    pinId: string;
    dir: string;
    x: number;
    y: number;
  }[];
}

test("explores one live circuit through flat, orthographic and free-camera views", async ({
  page,
}, testInfo) => {
  const noErrors = await captureBrowserErrors(page);
  const { studio } = await openBlankProject(page);
  await page.getByRole("button", { name: "Place starter circuit", exact: true }).click();
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-wire-count", "2");
  let cameraPrevious = "";
  let stableCamera = 0;
  await expect
    .poll(
      async () => {
        const current = (await studio.getAttribute("data-camera"))!;
        stableCamera = current === cameraPrevious ? stableCamera + 1 : 0;
        cameraPrevious = current;
        return stableCamera;
      },
      { intervals: [50] },
    )
    .toBeGreaterThanOrEqual(3);
  const revision = (await studio.getAttribute("data-document-revision"))!;
  const ids = (await studio.getAttribute("data-component-ids"))!;
  const camera2d = (await studio.getAttribute("data-camera"))!;
  await page.screenshot({ path: testInfo.outputPath("circuit-flat.png") });
  await switchView(page, "2.5d");
  const workspace = page.locator("[data-spatial-workspace]");
  await projectedPins(page);
  expect(JSON.parse((await workspace.getAttribute("data-spatial-camera"))!).projection).toBe(
    "orthographic",
  );
  await expect(workspace).toHaveAttribute("data-spatial-component-count", "3");
  await expect(workspace).toHaveAttribute("data-spatial-wire-count", "2");
  const orthographic = (await workspace.getAttribute("data-spatial-camera"))!;
  await page.screenshot({ path: testInfo.outputPath("circuit-orthographic.png") });
  await switchView(page, "3d");
  const canvas = workspace.locator("canvas");
  const box = (await canvas.boundingBox())!;
  const initial = (await workspace.getAttribute("data-spatial-camera"))!;
  expect(JSON.parse(initial).projection).toBe("perspective");
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.65);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.8 - 100, box.y + box.height * 0.65 + 35, {
    steps: 8,
  });
  await page.mouse.up();
  await expect(workspace).not.toHaveAttribute("data-spatial-camera", initial);
  await canvas.focus();
  const orbit = (await workspace.getAttribute("data-spatial-camera"))!;
  await page.keyboard.press("ArrowRight");
  await expect(workspace).not.toHaveAttribute("data-spatial-camera", orbit);
  const beforeZoom = JSON.parse((await workspace.getAttribute("data-spatial-camera"))!).zoom;
  await page.keyboard.press("Equal");
  await expect
    .poll(async () => JSON.parse((await workspace.getAttribute("data-spatial-camera"))!).zoom)
    .toBeGreaterThan(beforeZoom);
  await expect(studio).toHaveAttribute("data-document-revision", revision);
  await expect(studio).toHaveAttribute("data-component-ids", ids);
  const freeCamera = (await workspace.getAttribute("data-spatial-camera"))!;
  const accessibility = await new AxeBuilder({ page })
    .include("[data-spatial-workspace]")
    .analyze();
  expect(
    accessibility.violations.filter(({ impact }) => impact === "serious" || impact === "critical"),
  ).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("circuit-free-camera.png") });
  await switchView(page, "2.5d");
  await expect(workspace).toHaveAttribute("data-spatial-camera", orthographic);
  await switchView(page, "2d");
  await expect(studio).toHaveAttribute("data-camera", camera2d);
  await expect(page.locator("canvas.circuit-canvas")).toBeFocused();
  await switchView(page, "3d");
  await expect(workspace).toHaveAttribute("data-spatial-camera", freeCamera);
  await noErrors();
});

test("spatial pins wire the saved circuit and spatial placement stays editable in 2D", async ({
  page,
}, testInfo) => {
  const noErrors = await captureBrowserErrors(page);
  const { studio } = await openBlankProject(page);
  await page.locator("[data-open-share]").click();
  const share = page.locator("[data-share-card]");
  await share.locator("[data-share-advanced] > summary").click();
  const choosing = page.waitForEvent("filechooser");
  await share.locator("[data-share-open-snapshot]").click();
  await (
    await choosing
  ).setFiles({
    name: "spatial-wiring.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        format: "circuit-studio-circuit@1",
        components: [
          { id: "source", typeId: "C-INPUT", label: "A", x: 180, y: 200, rotation: 0 },
          { id: "sink", typeId: "C-OUTPUT", label: "Y", x: 480, y: 200, rotation: 0 },
        ],
        wires: [],
      }),
    ),
  });
  await expect(studio).toHaveAttribute("data-component-count", "2");
  await switchView(page, "2.5d");
  const workspace = page.locator("[data-spatial-workspace]");
  const canvas = workspace.locator("canvas");
  const box = (await canvas.boundingBox())!;
  const pins = await projectedPins(page);
  const source = pins.find((pin) => pin.dir === "out")!;
  const sink = pins.find((pin) => pin.dir === "in")!;
  await page.mouse.click(box.x + sink.x, box.y + sink.y);
  await expect(workspace).not.toHaveAttribute("data-spatial-wire-origin", "");
  await page.mouse.click(box.x + source.x, box.y + source.y);
  await expect(studio).toHaveAttribute("data-wire-count", "1");
  await page.locator("[data-undo]").click();
  await expect(studio).toHaveAttribute("data-wire-count", "0");
  await page.locator("[data-redo]").click();
  await expect(studio).toHaveAttribute("data-wire-count", "1");
  await primaryShortcut(page, "k");
  const command = page.getByRole("dialog", { name: "Command palette" });
  await expect(command).toBeVisible();
  await page.keyboard.press("Escape");
  await workspace.locator("[data-spatial-layer-select]").selectOption({ label: "Control" });
  await expect(workspace.locator("[data-spatial-layer-select]")).toHaveValue("L1");
  await workspace.locator("[data-spatial-open-parts]").click();
  await page.locator("[data-palette-search]").fill("NOT");
  await page.locator('[data-place-id="C-NOT"]').click();
  const placementBox = (await canvas.boundingBox())!;
  await canvas.click({ position: { x: placementBox.width * 0.68, y: placementBox.height * 0.7 } });
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await switchView(page, "2d");
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-wire-count", "1");
  await page.locator("[data-undo]").click();
  await expect(studio).toHaveAttribute("data-component-count", "2");
  await expect(studio).toHaveAttribute("data-wire-count", "1");
  await page.locator("[data-redo]").click();
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-document-persisted", "true");
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(studio).toHaveAttribute("data-projection", "2d");
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-wire-count", "1");
  await switchView(page, "3d");
  await projectedPins(page);
  await page.screenshot({ path: testInfo.outputPath("saved-spatial-circuit.png") });
  await noErrors();
});

test("drags a library part onto the active spatial floor and keeps the edit undoable", async ({
  page,
}, testInfo) => {
  const noErrors = await captureBrowserErrors(page);
  const { studio } = await openBlankProject(page);
  await page.getByRole("button", { name: "Place starter circuit", exact: true }).click();
  await expect(studio).toHaveAttribute("data-component-count", "3");
  const originalIds = JSON.parse((await studio.getAttribute("data-component-ids"))!) as string[];
  await switchView(page, "3d");
  const workspace = page.locator("[data-spatial-workspace]");
  await projectedPins(page);
  await workspace.locator("[data-spatial-layer-select]").selectOption({ label: "Control" });
  await workspace.locator("[data-spatial-open-parts]").click();
  await page.locator("[data-palette-search]").fill("NOT");
  const tile = (await page.locator('[data-place-id="C-NOT"]').boundingBox())!;
  const canvas = workspace.locator("canvas");
  const board = (await canvas.boundingBox())!;
  await page.mouse.move(tile.x + tile.width / 2, tile.y + tile.height / 2);
  await page.mouse.down();
  await page.mouse.move(tile.x + tile.width / 2 + 16, tile.y + tile.height / 2, { steps: 4 });
  await expect(page.locator("[data-palette-drag-preview]")).toBeVisible();
  await page.mouse.move(board.x + board.width * 0.72, board.y + board.height * 0.6, { steps: 12 });
  await page.mouse.up();
  await expect(page.locator("[data-palette-drag-preview]")).toBeHidden();
  await expect(studio).toHaveAttribute("data-component-count", "4");
  await expect(studio).toHaveAttribute("data-document-persisted", "true");
  const placed = await page.evaluate((originalIds) => {
    const projectId = location.pathname.split("/").at(-1)!;
    const project = JSON.parse(localStorage.getItem("circuit-studio.m0.projects")!)[projectId];
    return project.circuitDocuments[project.activeCircuitId].components.find(
      (part: { id: string }) => !originalIds.includes(part.id),
    );
  }, originalIds);
  expect(placed.typeId).toBe("C-NOT");
  expect(placed.properties.layerId).toBe("L1");
  await expect(canvas).toBeFocused();
  await page.locator("[data-undo]").click();
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await page.locator("[data-redo]").click();
  await expect(studio).toHaveAttribute("data-component-count", "4");
  await canvas.focus();
  await page.keyboard.press("Delete");
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-component-count", "4");
  await page.screenshot({ path: testInfo.outputPath("spatial-floor-placement.png") });
  await noErrors();
});

test("viewers explore spatial floors without changing the circuit or deleting a selection", async ({
  page,
}) => {
  const noErrors = await captureBrowserErrors(page);
  const { studio } = await openBlankProject(page);
  await page.getByRole("button", { name: "Place starter circuit", exact: true }).click();
  await switchView(page, "3d");
  const workspace = page.locator("[data-spatial-workspace]");
  const canvas = workspace.locator("canvas");
  await projectedPins(page);
  await canvas.focus();
  await primaryShortcut(page, "a");
  await expect(studio).toHaveAttribute("data-selection-count", "3");
  await page.evaluate(() => {
    localStorage.setItem("cs.role", "viewer");
    window.dispatchEvent(new CustomEvent("cs:settings-changed"));
  });
  await expect(workspace).toHaveAttribute("data-spatial-can-mutate", "false");
  const revision = (await studio.getAttribute("data-document-revision"))!;
  await workspace.locator("[data-spatial-layer-select]").selectOption({ label: "Control" });
  await expect(workspace.locator("[data-spatial-layer-select]")).toHaveValue("L1");
  await expect(studio).toHaveAttribute("data-document-revision", revision);
  await canvas.focus();
  await page.keyboard.press("Delete");
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-document-revision", revision);
  const previousCamera = (await workspace.getAttribute("data-spatial-camera"))!;
  await page.keyboard.press("ArrowRight");
  await expect(workspace).not.toHaveAttribute("data-spatial-camera", previousCamera);
  await noErrors();
});
