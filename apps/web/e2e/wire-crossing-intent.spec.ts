import { expect, test, type Locator, type Page } from "@playwright/test";
import type { CircuitDocument } from "@signal-foundry/project-model";
import { captureBrowserErrors, openBlankProject, primaryShortcut } from "./helpers";

async function command(page: Page, name: string) {
  await primaryShortcut(page, "k");
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  await dialog.getByRole("combobox", { name: "Search commands" }).fill(name);
  await dialog.getByRole("option", { name, exact: true }).click();
  await expect(dialog).toBeHidden();
}

async function savedDocument(page: Page, studio: Locator): Promise<CircuitDocument> {
  await expect(studio).toHaveAttribute("data-document-persisted", "true");
  return page.evaluate(() => {
    const projectId = location.pathname.split("/").at(-1)!;
    const project = JSON.parse(localStorage.getItem("circuit-studio.m0.projects")!)[projectId];
    return project.circuitDocuments[project.activeCircuitId];
  });
}

async function value(studio: Locator, label: string) {
  const values = JSON.parse((await studio.getAttribute("data-observed-values")) ?? "[]") as {
    label: string;
    value: string;
  }[];
  return values.find((part) => part.label === label)?.value;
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

test("intentional crossing joins a real signal, keeps undo exact, separates and survives projection and reload", async ({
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
  expect(joined.wires.every((wire) => wire.junctionIds?.includes(joined.junctions[0]!.id))).toBe(
    true,
  );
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
  expect(separated.junctions).toHaveLength(0);
  expect(separated.wires.every((wire) => !wire.junctionIds?.length)).toBe(true);
  expect(separated.components).toEqual(baseline.components);
  await page.reload();
  await expect(studio).toHaveAttribute("data-hydration-state", "ready");
  expect(await savedDocument(page, studio)).toEqual(separated);
  await noErrors();
});
