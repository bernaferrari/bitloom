import { getComponentDef } from "@signal-foundry/components";
import type { CircuitDocument } from "@signal-foundry/project-model";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { captureBrowserErrors, openBlankProject, primaryShortcut } from "./helpers";

async function savedDocument(page: Page): Promise<CircuitDocument> {
  await expect(page.locator("[data-component-count]")).toHaveAttribute(
    "data-document-persisted",
    "true",
  );
  return page.evaluate(() => {
    const projectId = location.pathname.split("/").at(-1)!;
    const project = JSON.parse(localStorage.getItem("circuit-studio.m0.projects")!)[projectId];
    return project.circuitDocuments[project.activeCircuitId];
  });
}

function poses(document: CircuitDocument) {
  return document.components
    .map((part) => ({ id: part.id, position: part.position, rotation: part.rotation }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

async function inputValues(studio: Locator) {
  const values = JSON.parse((await studio.getAttribute("data-observed-values")) ?? "[]") as {
    id: string;
    typeId: string;
    value: string;
  }[];
  return values
    .filter((part) => part.typeId === "C-INPUT")
    .map(({ id, value }) => ({ id, value }))
    .sort((a, b) => a.id.localeCompare(b.id));
}

async function bodyCenter(
  page: Page,
  studio: Locator,
  canvas: Locator,
  part: CircuitDocument["components"][number],
) {
  const def = getComponentDef(part.typeId)!;
  const pins = JSON.parse((await studio.getAttribute("data-pin-screen-positions")) ?? "[]") as {
    componentId: string;
    pinId: string;
    x: number;
    y: number;
  }[];
  const pin = pins.find((candidate) => candidate.componentId === part.id)!;
  const offset = def.pins.find((candidate) => candidate.id === pin.pinId)!.offset;
  const zoom = JSON.parse((await studio.getAttribute("data-camera"))!).zoom as number;
  const bounds = (await canvas.boundingBox())!;
  const point = {
    x: bounds.x + pin.x + (def.width / 2 - offset.x) * zoom,
    y: bounds.y + pin.y + (def.height / 2 - offset.y) * zoom,
  };
  expect(
    await page.evaluate(
      ({ x, y }) => document.elementFromPoint(x, y)?.matches("canvas.circuit-canvas"),
      point,
    ),
    "The imported part body must be reachable through the actual canvas",
  ).toBe(true);
  return point;
}

test("Shift-selects input bodies, ignores click jitter and moves off-grid parts as one undo", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "chromium-1440x900",
    "native mouse selection intent is covered once at a deterministic desktop canvas size",
  );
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
    name: "selection-intent.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        format: "circuit-studio-circuit@1",
        components: [
          { id: "source", typeId: "C-INPUT", label: "A", x: 203, y: 187, rotation: 0 },
          {
            id: "button",
            typeId: "C-INPUT",
            label: "B",
            variant: "button",
            x: 327,
            y: 289,
            rotation: 0,
          },
          { id: "gate", typeId: "C-NOT", label: "Invert", x: 563, y: 227, rotation: 0 },
        ],
        wires: [],
      }),
    ),
  });
  await expect(studio).toHaveAttribute("data-component-count", "3");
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
  const original = await savedDocument(page);
  const source = original.components.find((part) => part.properties.label === "A")!;
  const button = original.components.find((part) => part.properties.label === "B")!;
  const gate = original.components.find((part) => part.typeId === "C-NOT")!;
  expect([source.position, button.position, gate.position]).toEqual([
    { x: 203, y: 187 },
    { x: 327, y: 289 },
    { x: 563, y: 227 },
  ]);
  const initialValues = await inputValues(studio);
  expect(initialValues).toHaveLength(2);
  expect(initialValues.every((part) => part.value === "0")).toBe(true);
  const revision = (await studio.getAttribute("data-document-revision"))!;
  const undoDepth = Number(await studio.getAttribute("data-undo-depth"));
  const running = (await studio.getAttribute("data-sim-running"))!;

  await page.keyboard.down("Shift");
  try {
    for (const [index, part] of [source, button].entries()) {
      const point = await bodyCenter(page, studio, canvas, part);
      await page.mouse.move(point.x, point.y);
      await page.mouse.down();
      await expect(studio).toHaveAttribute("data-selection-count", String(index + 1));
      // Check before release: a momentary button would otherwise hide an
      // unintended drive pulse by returning to zero on pointerup.
      expect(await inputValues(studio)).toEqual(initialValues);
      await expect(studio).toHaveAttribute("data-wire-origin", "");
      await expect(studio).toHaveAttribute("data-wire-active", "false");
      await page.mouse.up();
    }
  } finally {
    await page.keyboard.up("Shift");
  }
  expect(await inputValues(studio)).toEqual(initialValues);
  await expect(studio).toHaveAttribute("data-wire-count", "0");
  await expect(studio).toHaveAttribute("data-document-revision", revision);
  await expect(studio).toHaveAttribute("data-undo-depth", String(undoDepth));
  await expect(studio).toHaveAttribute("data-sim-running", running);
  expect(poses(await savedDocument(page))).toEqual(poses(original));

  const sourceBody = await bodyCenter(page, studio, canvas, source);
  await page.mouse.dblclick(sourceBody.x, sourceBody.y);
  await expect
    .poll(async () => (await inputValues(studio)).find((part) => part.id === source.id)?.value)
    .toBe("1");
  await expect
    .poll(async () => (await inputValues(studio)).find((part) => part.id === button.id)?.value)
    .toBe("0");
  await page.mouse.dblclick(sourceBody.x, sourceBody.y);
  await expect.poll(() => inputValues(studio)).toEqual(initialValues);
  if (await right.isVisible())
    await right.getByRole("button", { name: /Collapse inspector/i }).click();

  const gateBody = await bodyCenter(page, studio, canvas, gate);
  await page.mouse.move(gateBody.x, gateBody.y);
  await page.mouse.down();
  await expect(studio).toHaveAttribute("data-drag-kind", "move");
  await page.mouse.move(gateBody.x + 3, gateBody.y + 1, { steps: 2 });
  await page.mouse.up();
  await expect(studio).toHaveAttribute("data-drag-kind", "");
  await expect(studio).toHaveAttribute("data-selection-count", "1");
  await expect(studio).toHaveAttribute("data-document-revision", revision);
  await expect(studio).toHaveAttribute("data-undo-depth", String(undoDepth));
  expect(poses(await savedDocument(page))).toEqual(poses(original));

  await canvas.focus();
  await primaryShortcut(page, "a");
  await expect(studio).toHaveAttribute("data-selection-count", "3");
  const dragStart = await bodyCenter(page, studio, canvas, gate);
  await page.mouse.move(dragStart.x, dragStart.y);
  await page.mouse.down();
  await page.mouse.move(dragStart.x + 60, dragStart.y + 35, { steps: 8 });
  await page.mouse.up();
  await expect(studio).not.toHaveAttribute("data-document-revision", revision);
  await expect(studio).toHaveAttribute("data-undo-depth", String(undoDepth + 1));
  const moved = await savedDocument(page);
  const movedSource = moved.components.find((part) => part.id === source.id)!;
  const delta = {
    x: movedSource.position.x - source.position.x,
    y: movedSource.position.y - source.position.y,
  };
  expect(Math.abs(delta.x) + Math.abs(delta.y)).toBeGreaterThan(0);
  expect(delta.x % 10).toBe(0);
  expect(delta.y % 10).toBe(0);
  for (const before of original.components) {
    const after = moved.components.find((part) => part.id === before.id)!;
    expect(after.position).toEqual({
      x: before.position.x + delta.x,
      y: before.position.y + delta.y,
    });
  }
  await primaryShortcut(page, "z");
  await expect(studio).toHaveAttribute("data-undo-depth", String(undoDepth));
  expect(poses(await savedDocument(page))).toEqual(poses(original));
  await primaryShortcut(page, "Shift+z");
  expect(poses(await savedDocument(page))).toEqual(poses(moved));
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  expect(poses(await savedDocument(page))).toEqual(poses(moved));
  await noErrors();
});
