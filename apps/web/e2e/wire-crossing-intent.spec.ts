import { expect, test, type Locator, type Page } from "@playwright/test";
import type { CircuitDocument } from "@signal-foundry/project-model";
import { captureBrowserErrors, openBlankProject, primaryShortcut } from "./helpers";
import AxeBuilder from "@axe-core/playwright";

async function command(page: Page, name: string) {
  await primaryShortcut(page, "k");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  await dialog.getByRole("combobox", { name: "Search commands" }).fill(name);
  await dialog.getByRole("option", { name, exact: true }).click();
  await expect(dialog).toBeHidden();
}

async function savedDocument(page: Page, studio: Locator): Promise<CircuitDocument> {
  await expect(studio).toHaveAttribute("data-document-persisted", "true");
  const circuitId = await page.locator("[data-circuit-switch]").inputValue();
  return page.evaluate((activeId) => {
    const projectId = location.pathname.split("/").at(-1)!;
    const project = JSON.parse(localStorage.getItem("circuit-studio.m0.projects")!)[projectId];
    return project.circuitDocuments[activeId];
  }, circuitId);
}

async function value(studio: Locator, label: string) {
  const values = JSON.parse((await studio.getAttribute("data-observed-values")) ?? "[]") as {
    label: string;
    value: string;
  }[];
  return values.find((part) => part.label === label)?.value;
}

async function componentValue(studio: Locator, id: string) {
  const values = JSON.parse((await studio.getAttribute("data-observed-values")) ?? "[]") as {
    id: string;
    value: string;
  }[];
  return values.find((part) => part.id === id)?.value;
}

async function point(studio: Locator, canvas: Locator, x: number, y: number) {
  const camera = JSON.parse((await studio.getAttribute("data-camera"))!) as {
    x: number;
    y: number;
    zoom: number;
  };
  const bounds = (await canvas.boundingBox())!;
  return { x: bounds.x + (x - camera.x) * camera.zoom, y: bounds.y + (y - camera.y) * camera.zoom };
}

async function settledCamera(studio: Locator) {
  let previousCamera = "";
  let stableSamples = 0;
  await expect
    .poll(
      async () => {
        const current = (await studio.getAttribute("data-camera"))!;
        stableSamples = current === previousCamera ? stableSamples + 1 : 0;
        previousCamera = current;
        return stableSamples;
      },
      { intervals: [50] },
    )
    .toBeGreaterThanOrEqual(3);
}

async function driveSourceHigh(page: Page, studio: Locator, canvas: Locator, x: number, y: number) {
  await expect.poll(() => value(studio, "Source")).toMatch(/^[01]$/);
  await settledCamera(studio);
  if ((await value(studio, "Source")) === "0") {
    const source = await point(studio, canvas, x, y);
    await page.mouse.dblclick(source.x, source.y);
  }
  await expect.poll(() => value(studio, "Source")).toBe("1");
}

test("intentional crossing preserves signal through views, chip reuse, blueprint placement, undo and reload", async ({
  page,
}, testInfo) => {
  const noErrors = await captureBrowserErrors(page);
  const { studio, canvas } = await openBlankProject(page, { reducedMotion: true });
  await page.locator("[data-open-share]").click();
  const share = page.locator("[data-share-card]");
  await share.locator("[data-share-advanced] > summary").click();
  const choosing = page.waitForEvent("filechooser");
  await share.locator("[data-share-open-snapshot]").click();
  await (
    await choosing
  ).setFiles({
    name: "intentional-crossing.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        format: "circuit-studio-circuit@1",
        components: [
          {
            id: "source",
            typeId: "C-INPUT",
            label: "Source",
            x: 200,
            y: 300,
            rotation: 0,
            layerId: "L0",
          },
          {
            id: "sink",
            typeId: "C-OUTPUT",
            label: "Direct",
            x: 600,
            y: 300,
            rotation: 0,
            layerId: "L0",
          },
          {
            id: "branch",
            typeId: "C-OUTPUT",
            label: "Crossed",
            x: 400,
            y: 440,
            rotation: 0,
            layerId: "L0",
          },
        ],
        wires: [
          {
            id: "horizontal",
            points: [228, 314, 600, 314],
            layerId: "L0",
            start: { componentId: "source", pinId: "y", role: "source" },
            end: { componentId: "sink", pinId: "a", role: "target" },
          },
          {
            id: "vertical",
            points: [400, 180, 400, 454],
            layerId: "L0",
            end: { componentId: "branch", pinId: "a", role: "target" },
          },
        ],
        junctions: [],
      }),
    ),
  });
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-wire-count", "2");
  if (await share.isVisible()) {
    await share.locator("[data-share-advanced] > summary").focus();
    await page.keyboard.press("Escape");
  }
  await expect(share).toBeHidden();
  const left = page.locator("[data-studio-left-panel]");
  if (await left.isVisible()) await page.locator("[data-close-parts-library]").click();
  const right = page.locator("[data-studio-right-panel]");
  if (await right.isVisible())
    await right.getByRole("button", { name: /Collapse inspector/i }).click();
  await page.locator('[data-dock-tool="select"]').click();
  await command(page, "Run simulation");
  await settledCamera(studio);
  const source = await point(studio, canvas, 214, 314);
  await page.mouse.dblclick(source.x, source.y);
  await expect.poll(() => value(studio, "Source")).toBe("1");
  await expect.poll(() => value(studio, "Direct")).toBe("1");
  await expect.poll(() => value(studio, "Crossed")).toBe("X");
  if (await right.isVisible())
    await right.getByRole("button", { name: /Collapse inspector/i }).click();
  const baseline = await savedDocument(page, studio);
  const undoDepth = Number(await studio.getAttribute("data-undo-depth"));

  // Both clicks land on wire segments, away from a part, a route handle or the crossing.
  const horizontal = await point(studio, canvas, 300, 314);
  const vertical = await point(studio, canvas, 400, 220);
  await page.mouse.click(horizontal.x, horizontal.y);
  await page.keyboard.down("Shift");
  try {
    await page.mouse.click(vertical.x, vertical.y);
  } finally {
    await page.keyboard.up("Shift");
  }
  const join = page.getByRole("button", { name: "Join crossing", exact: true });
  await expect(join).toBeVisible();
  expect(await savedDocument(page, studio)).toEqual(baseline);
  await join.click();
  await expect(studio).toHaveAttribute("data-junction-count", "1");
  await expect(studio).toHaveAttribute("data-undo-depth", String(undoDepth + 1));
  await expect.poll(() => value(studio, "Crossed")).toBe("1");
  await expect(page.getByRole("button", { name: "Keep separate", exact: true })).toBeVisible();
  const joined = await savedDocument(page, studio);
  expect(joined.junctions).toHaveLength(1);
  expect(
    joined.wires.every(
      (wire) =>
        wire.junctionIds?.includes(joined.junctions![0]!.id) ||
        String(wire.properties?.junctionIds ?? "")
          .split(",")
          .includes(joined.junctions![0]!.id),
    ),
  ).toBe(true);
  expect(joined.components).toEqual(baseline.components);
  expect(joined.wires.map((wire) => wire.points)).toEqual(
    baseline.wires.map((wire) => wire.points),
  );

  await canvas.focus();
  await primaryShortcut(page, "z");
  await expect.poll(() => value(studio, "Crossed")).toBe("X");
  expect(await savedDocument(page, studio)).toEqual(baseline);
  await primaryShortcut(page, "Shift+z");
  await expect.poll(() => value(studio, "Crossed")).toBe("1");
  expect(await savedDocument(page, studio)).toEqual(joined);
  await page.screenshot({ path: testInfo.outputPath("intentional-joined-crossing.png") });

  const revision = (await studio.getAttribute("data-document-revision"))!;
  for (const mode of ["2.5d", "3d", "2d"] as const) {
    await page.locator(`[data-view-mode="${mode}"]`).click();
    await expect(studio).toHaveAttribute("data-document-revision", revision);
    expect(await savedDocument(page, studio)).toEqual(joined);
  }
  await page.getByRole("button", { name: "Keep separate", exact: true }).click();
  await expect(studio).toHaveAttribute("data-junction-count", "0");
  await expect(studio).toHaveAttribute("data-undo-depth", String(undoDepth + 2));
  await expect.poll(() => value(studio, "Crossed")).toBe("X");
  const separated = await savedDocument(page, studio);
  expect(separated.junctions ?? []).toHaveLength(0);
  expect(
    separated.wires.every(
      (wire) => !wire.junctionIds?.length && !String(wire.properties?.junctionIds ?? "").length,
    ),
  ).toBe(true);
  expect(separated.components).toEqual(baseline.components);
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  expect(await savedDocument(page, studio)).toEqual(separated);

  // Reuse must preserve the intentional graph, including a free-ended branch.
  // Scalar input stimulation is runtime state; drive it again after reopening a sheet.
  await command(page, "Run simulation");
  await driveSourceHigh(page, studio, canvas, 214, 314);
  if (await right.isVisible())
    await right.getByRole("button", { name: /Collapse inspector/i }).click();
  const reloadedHorizontal = await point(studio, canvas, 300, 314);
  const reloadedVertical = await point(studio, canvas, 400, 220);
  await page.mouse.click(reloadedHorizontal.x, reloadedHorizontal.y);
  await page.keyboard.down("Shift");
  try {
    await page.mouse.click(reloadedVertical.x, reloadedVertical.y);
  } finally {
    await page.keyboard.up("Shift");
  }
  await page.getByRole("button", { name: "Join crossing", exact: true }).click();
  await expect.poll(() => value(studio, "Crossed")).toBe("1");
  const parentCircuit = await page.locator("[data-circuit-switch]").inputValue();
  await canvas.focus();
  await primaryShortcut(page, "a");
  await expect(studio).toHaveAttribute("data-selection-count", "3");
  await command(page, "Make Chip from selection");
  await expect(studio).toHaveAttribute("data-selection-count", "1");
  await expect(page.locator("[data-circuit-switch] option")).toHaveCount(2);
  await command(page, "Enter selected module");
  await expect(page.locator("[data-circuit-switch]")).not.toHaveValue(parentCircuit);
  const childCircuit = await page.locator("[data-circuit-switch]").inputValue();
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-wire-count", "2");
  await expect(studio).toHaveAttribute("data-junction-count", "1");
  await driveSourceHigh(page, studio, canvas, 14, 14);
  await expect.poll(() => value(studio, "Direct")).toBe("1");
  await expect.poll(() => value(studio, "Crossed")).toBe("1");
  const child = await savedDocument(page, studio);
  expect(
    child.wires.every(
      (wire) =>
        wire.junctionIds?.includes(child.junctions![0]!.id) ||
        String(wire.properties?.junctionIds ?? "")
          .split(",")
          .includes(child.junctions![0]!.id),
    ),
  ).toBe(true);
  expect(new Set(child.junctions![0]!.wireIds)).toEqual(
    new Set(child.wires.map((wire) => wire.id)),
  );
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(page.locator("[data-circuit-switch]")).toHaveValue(childCircuit);
  expect(await savedDocument(page, studio)).toEqual(child);
  await command(page, "Run simulation");
  await driveSourceHigh(page, studio, canvas, 14, 14);
  await expect.poll(() => value(studio, "Direct")).toBe("1");
  await expect.poll(() => value(studio, "Crossed")).toBe("1");

  // Saving arms the actual canvas workflow; the copy must carry its own graph.
  if (await right.isVisible())
    await right.getByRole("button", { name: /Collapse inspector/i }).click();
  await canvas.focus();
  await primaryShortcut(page, "a");
  await expect(studio).toHaveAttribute("data-selection-count", "3");
  const blueprintUndoDepth = Number(await studio.getAttribute("data-undo-depth"));
  await page.locator("[data-more-menu]").click();
  await page.getByRole("menuitem", { name: "Save blueprint", exact: true }).click();
  const stampBanner = page.locator("[data-blueprint-stamp-banner]");
  await expect(stampBanner).toContainText("Click the canvas to place");
  const savedBlueprint = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("circuit-studio.blueprints.v1")!),
  );
  expect(savedBlueprint).toHaveLength(1);
  expect(savedBlueprint[0].components).toHaveLength(3);
  expect(savedBlueprint[0].wires).toHaveLength(2);
  expect(savedBlueprint[0].junctions).toHaveLength(1);
  expect(await savedDocument(page, studio)).toEqual(child);
  await settledCamera(studio);
  const placementBounds = (await canvas.boundingBox())!;
  await page.mouse.click(
    placementBounds.x + placementBounds.width * 0.2,
    placementBounds.y + placementBounds.height * 0.85,
  );
  await expect(stampBanner).toBeHidden();
  await expect(studio).toHaveAttribute("data-component-count", "6");
  await expect(studio).toHaveAttribute("data-wire-count", "4");
  await expect(studio).toHaveAttribute("data-junction-count", "2");
  await expect(studio).toHaveAttribute("data-undo-depth", String(blueprintUndoDepth + 1));
  const stamped = await savedDocument(page, studio);
  const originalComponents = new Set(child.components.map((part) => part.id));
  const originalWires = new Set(child.wires.map((wire) => wire.id));
  const copiedComponents = stamped.components.filter((part) => !originalComponents.has(part.id));
  const copiedWires = stamped.wires.filter((wire) => !originalWires.has(wire.id));
  const copiedJunctions = stamped.junctions!.filter(
    (junction) => junction.id !== child.junctions![0]!.id,
  );
  const copiedIds = new Set(copiedComponents.map((part) => part.id));
  expect(copiedComponents).toHaveLength(3);
  expect(copiedWires).toHaveLength(2);
  expect(copiedJunctions).toHaveLength(1);
  expect(new Set(copiedJunctions[0]!.wireIds)).toEqual(new Set(copiedWires.map((wire) => wire.id)));
  expect(copiedWires.every((wire) => !wire.start || copiedIds.has(wire.start.componentId))).toBe(
    true,
  );
  expect(copiedWires.every((wire) => !wire.end || copiedIds.has(wire.end.componentId))).toBe(true);
  const copiedSource = copiedComponents.find((part) => part.typeId === "C-INPUT")!;
  const copiedOutputs = copiedComponents.filter((part) => part.typeId === "C-OUTPUT");
  const originalOutputs = child.components.filter((part) => part.typeId === "C-OUTPUT");
  for (const output of originalOutputs)
    await expect.poll(() => componentValue(studio, output.id)).toBe("1");
  for (const output of copiedOutputs)
    await expect.poll(() => componentValue(studio, output.id)).toBe("0");
  await expect.poll(() => componentValue(studio, copiedSource.id)).toBe("0");
  if (await right.isVisible())
    await right.getByRole("button", { name: /Collapse inspector/i }).click();
  await settledCamera(studio);
  const copiedSourcePoint = await point(
    studio,
    canvas,
    copiedSource.position.x + 14,
    copiedSource.position.y + 14,
  );
  await page.mouse.dblclick(copiedSourcePoint.x, copiedSourcePoint.y);
  await expect.poll(() => componentValue(studio, copiedSource.id)).toBe("1");
  for (const output of copiedOutputs)
    await expect.poll(() => componentValue(studio, output.id)).toBe("1");
  for (const output of originalOutputs)
    await expect.poll(() => componentValue(studio, output.id)).toBe("1");
  await canvas.focus();
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-component-count", "3");
  await expect(studio).toHaveAttribute("data-wire-count", "2");
  await expect(studio).toHaveAttribute("data-junction-count", "1");
  expect(await savedDocument(page, studio)).toEqual(child);
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  await expect(page.locator("[data-circuit-switch]")).toHaveValue(childCircuit);
  expect(await savedDocument(page, studio)).toEqual(child);
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem("circuit-studio.blueprints.v1")!)),
  ).toEqual(savedBlueprint);

  // A saved pattern remains discoverable after a fresh load, without rebuilding its source.
  if (!(await left.isVisible())) await page.locator("[data-dock-open-parts]").click();
  await left.locator("[data-saved-patterns-mode]").click();
  const search = left.locator("[data-saved-pattern-search]");
  await search.fill("no matching circuit exists");
  await expect(left.getByText("No matching patterns", { exact: true })).toBeVisible();
  await search.press("Escape");
  await expect(search).toHaveValue("");
  await expect(search).toBeFocused();
  const pattern = left.locator(`[data-saved-pattern="${savedBlueprint[0].id}"]`);
  await search.fill(savedBlueprint[0].name);
  await search.press("ArrowDown");
  await expect(pattern).toBeFocused();
  const libraryUndoDepth = (await studio.getAttribute("data-undo-depth"))!;
  await pattern.press("Enter");
  await expect(stampBanner).toBeVisible();
  await expect(canvas).toBeFocused();
  expect(await savedDocument(page, studio)).toEqual(child);
  await expect(studio).toHaveAttribute("data-undo-depth", libraryUndoDepth);
  await canvas.press("Escape");
  await expect(stampBanner).toBeHidden();
  expect(await savedDocument(page, studio)).toEqual(child);

  if (!(await left.isVisible())) await page.locator("[data-dock-open-parts]").click();
  const rename = left.locator(`[data-rename-pattern="${savedBlueprint[0].id}"]`);
  await rename.press("Enter");
  const name = left.locator("[data-pattern-name]");
  await expect(name).toBeFocused();
  await name.fill("Joined signal crossing");
  await name.press("Enter");
  const renamedBlueprint = savedBlueprint.map((entry: (typeof savedBlueprint)[number]) => ({
    ...entry,
    name: "Joined signal crossing",
  }));
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem("circuit-studio.blueprints.v1")!)),
  ).toEqual(renamedBlueprint);
  expect(await savedDocument(page, studio)).toEqual(child);
  await expect(studio).toHaveAttribute("data-undo-depth", libraryUndoDepth);
  await search.fill("Joined signal crossing");
  await expect(pattern).toHaveAccessibleName("Place Joined signal crossing");
  const accessibility = await new AxeBuilder({ page })
    .include("[data-studio-left-panel]")
    .analyze();
  expect(accessibility.violations, JSON.stringify(accessibility.violations, null, 2)).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("saved-patterns-library.png") });
  await search.press("Enter");
  await expect(stampBanner).toContainText("Joined signal crossing");
  await expect(canvas).toBeFocused();
  if (await left.isVisible()) await page.locator("[data-close-parts-library]").click();
  await settledCamera(studio);
  const libraryPlacementBounds = (await canvas.boundingBox())!;
  await page.mouse.click(
    libraryPlacementBounds.x + libraryPlacementBounds.width * 0.2,
    libraryPlacementBounds.y + libraryPlacementBounds.height * 0.85,
  );
  await expect(studio).toHaveAttribute("data-component-count", "6");
  await expect(studio).toHaveAttribute("data-wire-count", "4");
  await expect(studio).toHaveAttribute("data-junction-count", "2");
  await expect(stampBanner).toBeHidden();
  await canvas.focus();
  await primaryShortcut(page, "z");
  expect(await savedDocument(page, studio)).toEqual(child);
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  expect(await savedDocument(page, studio)).toEqual(child);
  expect(
    await page.evaluate(() => JSON.parse(localStorage.getItem("circuit-studio.blueprints.v1")!)),
  ).toEqual(renamedBlueprint);
  await noErrors();
});
