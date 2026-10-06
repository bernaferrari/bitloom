import { expect, test, type Page } from "@playwright/test";
import type { BoardDocument } from "@signal-foundry/project-model";
import { captureBrowserErrors, openBlankProject } from "./helpers";

async function savedBoard(page: Page): Promise<BoardDocument> {
  return page.evaluate(() => {
    const id = location.pathname.split("/").at(-1)!;
    return JSON.parse(localStorage.getItem("circuit-studio.m0.projects")!)[id].boards[0];
  });
}

test("physical crossing previews, checked manual vias, assisted routing, undo and reload preserve one board", async ({
  page,
}, testInfo) => {
  const noErrors = await captureBrowserErrors(page);
  const { studio } = await openBlankProject(page, { reducedMotion: true });
  await page.locator("[data-open-board-layout]").click();
  const workspace = page.locator("[data-pcb-workspace]");
  await expect(workspace).toBeVisible();
  await workspace.getByRole("button", { name: "Open crossing lab" }).click();
  await expect(workspace).toHaveAttribute("data-track-count", "4");
  await expect(workspace).toHaveAttribute("data-via-count", "2");
  await expect(workspace).toHaveAttribute("data-board-connected", "true");
  const initial = await savedBoard(page);
  for (const name of ["Undo board edit", "Redo board edit"]) {
    const target = (await workspace.getByRole("button", { name }).boundingBox())!;
    expect(target.width).toBeGreaterThanOrEqual(44);
    expect(target.height).toBeGreaterThanOrEqual(44);
  }
  const flatPads = await workspace.locator("[data-pcb-pad-target]").evaluateAll((pads) =>
    pads.map((pad) => ({
      id: pad.getAttribute("data-pad-id"),
      x: Number(pad.getAttribute("cx")),
      y: Number(pad.getAttribute("cy")),
    })),
  );
  const west = flatPads.find((pad) => pad.id === "west:pad-1")!,
    east = flatPads.find((pad) => pad.id === "east:pad-1")!;
  const north = flatPads.find((pad) => pad.id === "north:pad-1")!,
    south = flatPads.find((pad) => pad.id === "south:pad-1")!;
  expect(Math.abs(west.y - east.y)).toBeLessThan(0.01);
  expect(Math.abs(north.x - south.x)).toBeLessThan(0.01);
  expect(north.y).toBeLessThan(west.y);
  expect(west.y).toBeLessThan(south.y);
  await page.screenshot({ path: testInfo.outputPath("physical-board-flat.png") });
  await workspace.getByRole("button", { name: "Undo board edit" }).click();
  await expect(workspace.getByRole("button", { name: "Open crossing lab" })).toBeVisible();
  await workspace.getByRole("button", { name: "Redo board edit" }).click();
  expect(await savedBoard(page)).toEqual(initial);

  await workspace.getByRole("button", { name: "East / west Connected" }).click();
  await workspace.getByRole("button", { name: "Clear selected route" }).click();
  await expect(workspace).toHaveAttribute("data-track-count", "1");
  const unrouted = await savedBoard(page);
  await workspace.getByRole("button", { name: "Suggest route" }).click();
  await expect(workspace.getByRole("button", { name: "Apply route" })).toBeEnabled();
  expect(await savedBoard(page)).toEqual(unrouted);
  await workspace.getByRole("button", { name: "Cancel route" }).click();
  expect(await savedBoard(page)).toEqual(unrouted);

  // This keyboard path exercises the same route draft and layer transitions as pointer construction.
  await workspace.getByRole("button", { name: "Route manually" }).click();
  await workspace.locator('[data-board-pad-action="west:pad-1"]').press("Enter");
  await workspace.getByRole("button", { name: "Cancel route" }).press("Enter");
  await expect(workspace.getByRole("button", { name: "Cancel route" })).not.toBeVisible();
  expect(await savedBoard(page)).toEqual(unrouted);
  await workspace.getByRole("button", { name: "Route manually" }).press("Enter");
  await workspace.locator('[data-board-pad-action="west:pad-1"]').press("Enter");
  const surface = workspace.getByLabel("Board editing surface", { exact: true });
  await surface.focus();
  await page.keyboard.down("Shift");
  try {
    for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowRight");
  } finally {
    await page.keyboard.up("Shift");
  }
  await page.keyboard.press("Enter");
  await workspace.getByLabel("Active copper layer").selectOption("bottom");
  await surface.focus();
  await page.keyboard.down("Shift");
  try {
    for (let i = 0; i < 8; i++) await page.keyboard.press("ArrowRight");
  } finally {
    await page.keyboard.up("Shift");
  }
  await page.keyboard.press("Enter");
  await workspace.getByLabel("Active copper layer").selectOption("top");
  expect(await savedBoard(page)).toEqual(unrouted);
  await workspace.locator('[data-board-pad-action="east:pad-1"]').press("Enter");
  await expect(workspace).toHaveAttribute("data-board-connected", "true");
  await expect(workspace).toHaveAttribute("data-via-count", "2");
  const manual = await savedBoard(page);
  expect(manual.vias.map((via) => via.positionMm)).toEqual([
    { x: 16, y: 14 },
    { x: 24, y: 14 },
  ]);
  expect(manual.tracks.find((track) => track.copperLayerId === "bottom")?.pointsMm).toEqual([
    { x: 16, y: 14 },
    { x: 24, y: 14 },
  ]);
  await workspace.getByRole("button", { name: "Undo board edit" }).click();
  expect(await savedBoard(page)).toEqual(unrouted);
  await workspace.getByRole("button", { name: "Redo board edit" }).click();
  expect(await savedBoard(page)).toEqual(manual);

  for (const mode of ["2.5d", "3d", "2d"]) {
    await workspace.locator(`[data-view-mode="${mode}"]`).click();
    await expect(workspace.locator(`[data-view-mode="${mode}"]`)).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    if (mode !== "2d") {
      await workspace.getByRole("button", { name: "Explode layers" }).click();
      await expect(
        workspace.getByText("Display spacing only. Actual dimensions stay unchanged."),
      ).toBeVisible();
      await workspace.getByRole("button", { name: "Explode layers" }).click();
    }
    if (mode === "3d") {
      const tracks = workspace.locator("g[data-track-id] path");
      const copperPaths = () =>
        tracks.evaluateAll((paths) => paths.map((path) => path.getAttribute("d")));
      const beforeOrbit = await copperPaths();
      expect(beforeOrbit.length).toBeGreaterThan(0);
      const viewport = (await workspace.locator("svg.cs-pcb-viewport").boundingBox())!;
      const start = { x: viewport.x + viewport.width * 0.8, y: viewport.y + viewport.height * 0.2 };
      await page.mouse.move(start.x, start.y);
      await page.mouse.down();
      await page.mouse.move(start.x + 45, start.y + 25, { steps: 4 });
      await page.mouse.up();
      await expect.poll(copperPaths).not.toEqual(beforeOrbit);
      const beforeZoom = await copperPaths();
      await page.mouse.wheel(0, -120);
      await expect.poll(copperPaths).not.toEqual(beforeZoom);
    }
    expect(await savedBoard(page)).toEqual(manual);
  }
  await workspace.getByRole("button", { name: "Clear selected route" }).click();
  await workspace.getByRole("button", { name: "Suggest route" }).click();
  await workspace.getByRole("button", { name: "Apply route" }).click();
  await expect(workspace).toHaveAttribute("data-board-connected", "true");
  const assisted = await savedBoard(page);
  await workspace.getByRole("button", { name: "Return to circuit" }).click();
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await page.reload();
  await page.locator("[data-open-board-layout]").click();
  await expect(workspace).toHaveAttribute("data-board-connected", "true");
  expect(await savedBoard(page)).toEqual(assisted);
  await workspace.getByRole("button", { name: "East / west Connected" }).click();
  const connection = workspace.locator("[data-board-connection-info]");
  await connection.locator("summary").press("Enter");
  await expect(connection.locator('[data-connected="true"]')).toBeVisible();
  await expect(connection).toContainText("J1.1 · J2.1");
  await connection.getByRole("button", { name: "Inspect layers" }).press("Enter");
  await expect(workspace.locator('[data-view-mode="2.5d"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(workspace.getByRole("button", { name: "Explode layers" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(await savedBoard(page)).toEqual(assisted);
  await page.screenshot({ path: testInfo.outputPath("physical-board-orthographic.png") });
  const darkAccessibility = await new AxeBuilder({ page })
    .include("[data-pcb-workspace]")
    .analyze();
  expect(
    darkAccessibility.violations,
    JSON.stringify(darkAccessibility.violations, null, 2),
  ).toEqual([]);
  await workspace.getByRole("button", { name: "Return to circuit" }).click();
  await page.locator("[data-more-menu]").click();
  await page.getByRole("menuitem", { name: "Use light theme", exact: true }).click();
  await page.locator("[data-open-board-layout]").click();
  const lightAccessibility = await new AxeBuilder({ page })
    .include("[data-pcb-workspace]")
    .analyze();
  expect(
    lightAccessibility.violations,
    JSON.stringify(lightAccessibility.violations, null, 2),
  ).toEqual([]);
  expect(await savedBoard(page)).toEqual(assisted);
  await page.screenshot({ path: testInfo.outputPath("physical-board-light.png") });
  await noErrors();
});
import AxeBuilder from "@axe-core/playwright";
