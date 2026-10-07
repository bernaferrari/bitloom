import { expect, test, type Page } from "@playwright/test";
import type { BoardDocument } from "@signal-foundry/project-model";
import { captureBrowserErrors, openBlankProject } from "./helpers";
import AxeBuilder from "@axe-core/playwright";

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

test("physical device placement previews precisely, cancels safely, and persists as one undo", async ({
  page,
}, testInfo) => {
  const noErrors = await captureBrowserErrors(page);
  const { studio } = await openBlankProject(page, { reducedMotion: true });
  await page.locator("[data-open-board-layout]").click();
  const workspace = page.locator("[data-pcb-workspace]");
  await workspace.getByRole("button", { name: "Open crossing lab" }).click();
  const initial = await savedBoard(page);
  await workspace.locator("[data-board-devices] > summary").press("Enter");
  await workspace.locator('[data-board-device-action="west"]').press("Enter");
  const deviceRow = workspace.locator('[data-board-device-action="west"]');
  expect(await deviceRow.evaluate((row) => getComputedStyle(row).display)).toBe("flex");
  const reference = (await deviceRow.locator("span").first().boundingBox())!;
  const side = (await deviceRow.locator("span").last().boundingBox())!;
  expect(side.x).toBeGreaterThan(reference.x + reference.width);
  const inspector = workspace.locator('[data-board-device-inspector="west"]');
  const x = inspector.getByRole("textbox", { name: "X (mm)", exact: true });
  const y = inspector.getByRole("textbox", { name: "Y (mm)", exact: true });
  const rotation = inspector.getByRole("combobox", { name: "Device rotation" });
  await expect(x).toHaveValue("4");
  await expect(y).toHaveValue("14");
  const westPad = workspace.locator('[data-pcb-pad-target][data-pad-id="west:pad-1"]');
  const savedPadX = await westPad.getAttribute("cx");
  await x.fill("-5");
  await expect(inspector.getByRole("button", { name: "Apply placement" })).toBeDisabled();
  await expect(inspector.getByRole("alert")).toContainText("inside the board outline");
  expect(await savedBoard(page)).toEqual(initial);
  await x.fill("6");
  await rotation.selectOption("90");
  await expect(inspector.getByRole("button", { name: "Apply placement" })).toBeEnabled();
  await expect.poll(() => westPad.getAttribute("cx")).not.toBe(savedPadX);
  await expect(inspector.locator("[data-device-route-review]")).toBeVisible();
  expect(await savedBoard(page)).toEqual(initial);
  await inspector.getByRole("button", { name: "Cancel placement" }).press("Enter");
  await expect(x).toHaveValue("4");
  await expect(rotation).toHaveValue("0");
  await expect(westPad).toHaveAttribute("cx", savedPadX!);

  await x.fill("4,25");
  await expect(x).toHaveValue("4,25");
  await expect(inspector.getByRole("button", { name: "Apply placement" })).toBeEnabled();
  expect(await savedBoard(page)).toEqual(initial);
  await inspector.getByRole("button", { name: "Cancel placement" }).press("Enter");

  await x.fill("20");
  await y.fill("4");
  const placementChecks = inspector.locator("[data-device-placement-checks]");
  await expect(placementChecks.locator('[data-placement-issue="short"]').first()).toContainText(
    "Copper from different or unassigned nets touches on the same layer",
  );
  await expect(placementChecks).toContainText("East / west");
  await expect(placementChecks).toContainText("North / south");
  expect(await savedBoard(page)).toEqual(initial);
  await inspector.getByRole("button", { name: "Cancel placement" }).press("Enter");

  const surface = workspace.getByLabel("Board editing surface", { exact: true });
  await inspector.getByRole("button", { name: "Move selected device" }).click();
  await expect(surface).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(x).toHaveValue("4.25");
  await page.keyboard.press("Shift+ArrowUp");
  await expect(y).toHaveValue("13");
  expect(await savedBoard(page)).toEqual(initial);
  await inspector.getByRole("button", { name: "Cancel placement" }).press("Enter");
  await expect(surface).toBeFocused();

  await inspector.getByRole("button", { name: "Move selected device" }).click();
  const target = (await westPad.boundingBox())!;
  const start = { x: target.x + target.width / 2, y: target.y + target.height / 2 };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 40, start.y + 20, { steps: 5 });
  await page.mouse.up();
  await expect.poll(async () => Number(await x.inputValue())).toBeGreaterThan(4);
  const dragged = Number(await x.inputValue());
  expect(dragged * 4).toBe(Math.round(dragged * 4));
  expect(await savedBoard(page)).toEqual(initial);
  await inspector.getByRole("button", { name: "Cancel placement" }).press("Enter");
  await expect(x).toHaveValue("4");

  await x.fill("6");
  await x.press("Escape");
  await expect(workspace).toBeVisible();
  await expect(x).toHaveValue("4");
  await expect(inspector.getByRole("button", { name: "Apply placement" })).toBeHidden();
  expect(await savedBoard(page)).toEqual(initial);

  await x.fill("6");
  await y.fill("12");
  await rotation.selectOption("90");
  for (const mode of ["2.5d", "3d", "2d", "3d"]) {
    await workspace.locator(`[data-view-mode="${mode}"]`).click();
    await expect(x).toHaveValue("6");
    await expect(y).toHaveValue("12");
    await expect(rotation).toHaveValue("90");
    expect(await savedBoard(page)).toEqual(initial);
  }
  const accessibility = await new AxeBuilder({ page }).include("[data-pcb-workspace]").analyze();
  expect(accessibility.violations, JSON.stringify(accessibility.violations, null, 2)).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("physical-device-placement-preview.png") });
  await inspector.getByRole("button", { name: "Apply placement" }).press("Enter");
  const placed = await savedBoard(page);
  expect(placed.devices).toEqual(
    initial.devices.map((device) =>
      device.id === "west" ? { ...device, positionMm: { x: 6, y: 12 }, rotationDeg: 90 } : device,
    ),
  );
  expect(placed.tracks).toEqual(initial.tracks);
  expect(placed.vias).toEqual(initial.vias);
  expect(placed.nets).toEqual(initial.nets);
  expect(placed.footprints).toEqual(initial.footprints);
  await expect(workspace).toHaveAttribute("data-board-connected", "false");
  await workspace.getByRole("button", { name: "Undo board edit" }).click();
  expect(await savedBoard(page)).toEqual(initial);
  await expect(workspace).toHaveAttribute("data-board-connected", "true");
  await workspace.getByRole("button", { name: "Redo board edit" }).click();
  expect(await savedBoard(page)).toEqual(placed);
  await page.reload();
  await page.locator("[data-open-board-layout]").click();
  expect(await savedBoard(page)).toEqual(placed);
  await workspace.locator("[data-board-devices] > summary").press("Enter");
  await workspace.locator('[data-board-device-action="west"]').press("Enter");
  await expect(x).toHaveValue("6");
  await expect(y).toHaveValue("12");
  await expect(rotation).toHaveValue("90");
  await workspace.getByRole("button", { name: "East / west Unrouted", exact: true }).click();
  await workspace.getByRole("button", { name: "Suggest route" }).click();
  await expect(workspace.getByRole("button", { name: "Apply route" })).toBeEnabled();
  expect(await savedBoard(page)).toEqual(placed);
  await workspace.getByRole("button", { name: "Apply route" }).click();
  await expect(workspace).toHaveAttribute("data-board-connected", "true");
  const rerouted = await savedBoard(page);
  expect(rerouted.devices).toEqual(placed.devices);
  expect(rerouted.nets).toEqual(placed.nets);
  expect(rerouted.footprints).toEqual(placed.footprints);
  expect(rerouted.tracks).not.toEqual(placed.tracks);
  await workspace.getByRole("button", { name: "Undo board edit" }).click();
  expect(await savedBoard(page)).toEqual(placed);
  await workspace.getByRole("button", { name: "Redo board edit" }).click();
  expect(await savedBoard(page)).toEqual(rerouted);
  await workspace.getByRole("button", { name: "Return to circuit" }).click();
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await noErrors();
});
