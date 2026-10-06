import { expect, test, type Page } from "@playwright/test";
import { getComponentDef } from "@signal-foundry/components";
import type { CircuitDocument } from "@signal-foundry/project-model";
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

async function partCenter(page: Page, id: string) {
  const workspace = page.locator("[data-spatial-workspace]");
  await expect
    .poll(async () => {
      const pins = JSON.parse(
        (await workspace.getAttribute("data-spatial-pin-positions")) ?? "[]",
      ) as { componentId: string }[];
      return pins.filter((pin) => pin.componentId === id).length;
    })
    .toBe(2);
  const pins = JSON.parse((await workspace.getAttribute("data-spatial-pin-positions"))!) as {
    componentId: string;
    x: number;
    y: number;
  }[];
  const partPins = pins.filter((pin) => pin.componentId === id);
  const canvas = workspace.locator("canvas");
  const box = (await canvas.boundingBox())!;
  return {
    canvas,
    workspace,
    x: box.x + (partPins[0]!.x + partPins[1]!.x) / 2,
    y: box.y + (partPins[0]!.y + partPins[1]!.y) / 2,
  };
}

function expectAttachedEndpoints(document: CircuitDocument) {
  for (const wire of document.wires) {
    for (const side of ["start", "end"] as const) {
      const endpoint = wire[side] ?? {
        componentId: wire.properties?.[`${side}ComponentId`],
        pinId: wire.properties?.[`${side}PinId`],
        role: wire.properties?.[`${side}Role`],
      };
      expect(endpoint.role).toBe(side === "start" ? "source" : "target");
      const part = document.components.find((component) => component.id === endpoint.componentId)!;
      expect(part).toBeDefined();
      const pin = getComponentDef(part.typeId)!.pins.find(
        (candidate) => candidate.id === endpoint.pinId,
      )!;
      expect(pin).toBeDefined();
      const terminal = side === "start" ? wire.points[0]! : wire.points.at(-1)!;
      expect(terminal).toEqual({
        x: part.position.x + pin.offset.x,
        y: part.position.y + pin.offset.y,
      });
    }
  }
}

for (const mode of ["2.5d", "3d"] as const) {
  test(`${mode} part drags preview the saved circuit, preserve wiring and commit one undo step`, async ({
    page,
  }, testInfo) => {
    const noErrors = await captureBrowserErrors(page);
    const { studio } = await openBlankProject(page);
    await page.getByRole("button", { name: "Place starter circuit", exact: true }).click();
    await expect(studio).toHaveAttribute("data-component-count", "3");
    await expect(studio).toHaveAttribute("data-wire-count", "2");
    const original = await savedDocument(page);
    const gate = original.components.find((part) => part.typeId === "C-NOT")!;
    await page.locator(`[data-view-mode="${mode}"]`).click();
    const workspace = page.locator("[data-spatial-workspace]");
    await expect(workspace).toHaveAttribute("data-spatial-mode", mode);
    await workspace.locator("[data-spatial-layer-select]").selectOption({ label: "Control" });
    const point = await partCenter(page, gate.id);
    const camera = (await workspace.getAttribute("data-spatial-camera"))!;
    const pins = (await workspace.getAttribute("data-spatial-pin-positions"))!;
    const revision = (await studio.getAttribute("data-document-revision"))!;
    const undoDepth = Number(await studio.getAttribute("data-undo-depth"));
    await page.mouse.move(point.x, point.y);
    await page.mouse.down();
    await page.mouse.move(point.x + 70, point.y + 45, { steps: 12 });
    await expect(workspace).toHaveAttribute("data-spatial-drag-state", "moving");
    await expect(workspace).not.toHaveAttribute("data-spatial-pin-positions", pins);
    await expect(studio).toHaveAttribute("data-document-revision", revision);
    await expect(workspace).toHaveAttribute("data-spatial-camera", camera);
    await page.mouse.up();
    await expect(workspace).toHaveAttribute("data-spatial-drag-state", "idle");
    await expect(studio).not.toHaveAttribute("data-document-revision", revision);
    await expect(studio).toHaveAttribute("data-undo-depth", String(undoDepth + 1));
    const moved = await savedDocument(page);
    await testInfo.attach("saved-spatial-move", {
      body: JSON.stringify({ original, moved }),
      contentType: "application/json",
    });
    const movedGate = moved.components.find((part) => part.id === gate.id)!;
    expect(movedGate.position).not.toEqual(gate.position);
    expect(movedGate.properties.layerId ?? "L0").toBe(gate.properties.layerId ?? "L0");
    expectAttachedEndpoints(moved);
    await primaryShortcut(page, "z");
    await expect
      .poll(
        async () =>
          (await savedDocument(page)).components.find((part) => part.id === gate.id)!.position,
      )
      .toEqual(gate.position);
    expect((await savedDocument(page)).wires).toEqual(original.wires);
    await primaryShortcut(page, "Shift+z");
    await expect
      .poll(
        async () =>
          (await savedDocument(page)).components.find((part) => part.id === gate.id)!.position,
      )
      .toEqual(movedGate.position);

    const next = await partCenter(page, gate.id);
    const cancelRevision = (await studio.getAttribute("data-document-revision"))!;
    await page.mouse.move(next.x, next.y);
    await page.mouse.down();
    await page.mouse.move(next.x - 60, next.y + 35, { steps: 8 });
    await expect(workspace).toHaveAttribute("data-spatial-drag-state", "moving");
    await page.keyboard.press("Escape");
    await page.mouse.up();
    await expect(workspace).toHaveAttribute("data-spatial-drag-state", "idle");
    await expect(studio).toHaveAttribute("data-projection", mode);
    await expect(studio).toHaveAttribute("data-document-revision", cancelRevision);
    expect(
      (await savedDocument(page)).components.find((part) => part.id === gate.id)!.position,
    ).toEqual(movedGate.position);
    await page.screenshot({ path: testInfo.outputPath(`direct-move-${mode}.png`) });
    await page.reload();
    await expect(studio).toHaveAttribute("data-hydration-state", "ready");
    await expect(studio).toHaveAttribute("data-projection", "2d");
    const reopened = await savedDocument(page);
    expect(reopened.components.find((part) => part.id === gate.id)!.position).toEqual(
      movedGate.position,
    );
    expectAttachedEndpoints(reopened);
    await noErrors();
  });
}

test("a spatial clock step advances the real flip-flop without changing its circuit", async ({
  page,
}, testInfo) => {
  const noErrors = await captureBrowserErrors(page);
  const { studio } = await openBlankProject(page);
  await page.locator("[data-open-share]").click();
  await page.locator("[data-share-advanced] > summary").click();
  const choosing = page.waitForEvent("filechooser");
  await page.locator("[data-share-open-snapshot]").click();
  await (
    await choosing
  ).setFiles({
    name: "spatial-clock.json",
    mimeType: "application/json",
    buffer: Buffer.from(
      JSON.stringify({
        format: "circuit-studio-circuit@1",
        components: [
          { id: "clock", typeId: "C-INPUT", label: "CLK", x: 180, y: 214, rotation: 0 },
          { id: "data", typeId: "C-INPUT", label: "D", x: 180, y: 140, rotation: 0 },
          { id: "memory", typeId: "C-DFF", label: "Memory", x: 360, y: 200, rotation: 0 },
          { id: "output", typeId: "C-OUTPUT", label: "Q", x: 580, y: 206, rotation: 0 },
        ],
        wires: [
          {
            id: "clock-wire",
            points: [208, 228, 360, 228],
            start: { componentId: "clock", pinId: "y", role: "source" },
            end: { componentId: "memory", pinId: "clk", role: "target" },
          },
          {
            id: "data-wire",
            points: [208, 154, 270, 154, 270, 212, 360, 212],
            start: { componentId: "data", pinId: "y", role: "source" },
            end: { componentId: "memory", pinId: "d", role: "target" },
          },
          {
            id: "output-wire",
            points: [416, 220, 580, 220],
            start: { componentId: "memory", pinId: "q", role: "source" },
            end: { componentId: "output", pinId: "a", role: "target" },
          },
        ],
      }),
    ),
  });
  await expect(studio).toHaveAttribute("data-component-count", "4");
  await expect(studio).toHaveAttribute("data-wire-count", "3");
  await page.keyboard.press("Escape");
  const document = await savedDocument(page);
  const data = document.components.find((part) => part.properties.label === "D")!;
  await page.locator('[data-view-mode="3d"]').click();
  await primaryShortcut(page, "k");
  const command = page.getByRole("dialog", { name: "Command palette" });
  await command.getByRole("combobox").fill("open object tree");
  await command.getByRole("option", { name: "Open object tree", exact: true }).click();
  await page.locator(`[data-object-component="${data.id}"]`).click();
  const canvas = page.locator("[data-spatial-workspace] canvas");
  await canvas.focus();
  await page.keyboard.press("Space");
  const observed = async (label: string) => {
    const values = JSON.parse((await studio.getAttribute("data-observed-values"))!) as {
      label: string;
      value: string;
    }[];
    return values.find((row) => row.label === label)?.value;
  };
  await expect.poll(() => observed("D")).toBe("1");
  const right = page.locator("[data-studio-right-panel]");
  if (await right.isVisible())
    await right.getByRole("button", { name: /Collapse inspector/i }).click();
  const closeParts = page.locator("[data-close-parts-library]");
  if (await closeParts.isVisible()) await closeParts.click();
  const revision = (await studio.getAttribute("data-document-revision"))!;
  const step = page.locator("[data-spatial-step-clock]");
  await expect(step).toBeVisible();
  await step.click();
  await expect.poll(() => observed("CLK")).toBe("1");
  await expect.poll(() => observed("Q")).toBe("1");
  await expect(step).toBeEnabled();
  await expect(studio).toHaveAttribute("data-document-revision", revision);
  await page.screenshot({ path: testInfo.outputPath("spatial-clock-capture.png") });
  await noErrors();
});
