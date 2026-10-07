import { expect, test, type Page, type TestInfo } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import type { BoardDocument } from "@signal-foundry/project-model";
import { captureBrowserErrors, openBlankProject } from "./helpers";

async function savedProject(page: Page) {
  return page.evaluate(() => {
    const id = location.pathname.split("/").at(-1)!;
    return JSON.parse(localStorage.getItem("circuit-studio.m0.projects")!)[id];
  });
}

async function downloadBoard(page: Page, testInfo: TestInfo, name: string) {
  const button = page.locator("[data-board-kicad-export]");
  const pending = page.waitForEvent("download");
  await button.press("Enter");
  const download = await pending;
  expect(download.suggestedFilename()).toBe("Two-signals-one-crossing.zip");
  const path = testInfo.outputPath(`${name}.zip`);
  await download.saveAs(path);
  // Python's standard ZIP reader independently verifies the central directory and each CRC.
  const files = JSON.parse(
    execFileSync(
      "python3",
      [
        "-c",
        "import sys, zipfile, json\nwith zipfile.ZipFile(sys.argv[1]) as z:\n assert z.testzip() is None\n print(json.dumps({name:z.read(name).decode('utf-8') for name in z.namelist()}))",
        path,
      ],
      { encoding: "utf8" },
    ),
  ) as Record<string, string>;
  expect(Object.keys(files).sort()).toEqual([
    "Two-signals-one-crossing.kicad_dru",
    "Two-signals-one-crossing.kicad_pcb",
    "Two-signals-one-crossing.kicad_pro",
  ]);
  const pcb = files["Two-signals-one-crossing.kicad_pcb"]!;
  const token = pcb.match(/\(property "SignalFoundry:SourceBoard" ("(?:\\.|[^"\\])*")\)/)![1]!;
  const source = JSON.parse(JSON.parse(token)) as BoardDocument;
  return { files, source, bytes: await readFile(path) };
}

function expectSameBoard(actual: BoardDocument, expected: BoardDocument) {
  // Native export sorts identity collections for reproducibility; ordering is not identity.
  for (const key of ["devices", "nets", "tracks", "vias", "footprints"] as const) {
    expect([...actual[key]].sort((a, b) => a.id.localeCompare(b.id))).toEqual(
      [...expected[key]].sort((a, b) => a.id.localeCompare(b.id)),
    );
  }
  expect(actual.outlineMm).toEqual(expected.outlineMm);
  expect(actual.stackup).toEqual(expected.stackup);
  expect(actual.rules).toEqual(expected.rules);
}

test("KiCad ZIP exports saved copper and rules, excludes previews, and leaves project history intact", async ({
  page,
}, testInfo) => {
  const noErrors = await captureBrowserErrors(page);
  const { studio } = await openBlankProject(page, { reducedMotion: true });
  await page.locator("[data-open-board-layout]").click();
  const workspace = page.locator("[data-pcb-workspace]");
  await workspace.getByRole("button", { name: "Open crossing lab" }).click();
  const initial = await savedProject(page);
  const board = initial.boards[0] as BoardDocument;
  await workspace.locator("[data-board-exchange] > summary").press("Enter");
  const exported = await downloadBoard(page, testInfo, "saved");
  expectSameBoard(exported.source, board);
  expect(
    JSON.parse(exported.files["Two-signals-one-crossing.kicad_pro"]!).board.design_settings.rules,
  ).toEqual({
    min_clearance: board.rules.clearanceMm,
    min_copper_edge_clearance: board.rules.edgeClearanceMm,
    min_track_width: board.rules.minTrackWidthMm,
  });
  expect(exported.files["Two-signals-one-crossing.kicad_dru"]).toContain(
    "(constraint clearance (min 0.2mm))",
  );
  await expect(workspace.locator("[data-board-export-feedback]")).toContainText(
    "Extract the files together",
  );
  const notes = workspace.locator("[data-board-export-notes]");
  await expect(notes).toHaveJSProperty("open", false);
  await notes.locator("summary").press("Enter");
  await expect(workspace.locator('[data-board-export-diagnostic="no-3d-models"]')).toBeVisible();
  await notes.locator("summary").press("Enter");
  await expect(notes).toHaveJSProperty("open", false);
  expect(await savedProject(page)).toEqual(initial);

  await workspace.locator("[data-board-devices] > summary").press("Enter");
  await workspace.locator('[data-board-device-action="west"]').press("Enter");
  const inspector = workspace.locator('[data-board-device-inspector="west"]');
  await inspector.getByRole("textbox", { name: "X (mm)", exact: true }).fill("6");
  await inspector.getByRole("textbox", { name: "Y (mm)", exact: true }).fill("12");
  await expect(workspace.locator("[data-board-export-preview-notice]")).toBeVisible();
  const preview = await downloadBoard(page, testInfo, "preview-excluded");
  expect(preview.bytes).toEqual(exported.bytes);
  expect(await savedProject(page)).toEqual(initial);
  const accessibility = await new AxeBuilder({ page }).include("[data-pcb-workspace]").analyze();
  expect(accessibility.violations, JSON.stringify(accessibility.violations, null, 2)).toEqual([]);
  await page.screenshot({ path: testInfo.outputPath("kicad-board-export.png") });

  await inspector.getByRole("button", { name: "Apply placement" }).press("Enter");
  await expect(workspace.locator("[data-board-export-preview-notice]")).toBeHidden();
  const applied = await savedProject(page);
  const changed = await downloadBoard(page, testInfo, "applied");
  expectSameBoard(changed.source, applied.boards[0]);
  expect(changed.source.devices.find((device) => device.id === "west")!.positionMm).toEqual({
    x: 6,
    y: 12,
  });
  expect(changed.bytes).not.toEqual(exported.bytes);
  expect(changed.source.tracks).toEqual(exported.source.tracks);
  expect(applied.circuits).toEqual(initial.circuits);
  await workspace.getByRole("button", { name: "Undo board edit" }).click();
  const undone = await savedProject(page);
  expect(undone.boards).toEqual(initial.boards);
  expect(undone.circuits).toEqual(initial.circuits);

  await workspace.getByRole("button", { name: "East / west Connected" }).click();
  await workspace.getByRole("button", { name: "Clear selected route" }).click();
  const unrouted = await savedProject(page);
  await workspace.getByRole("button", { name: "Suggest route" }).click();
  await expect(workspace.locator("[data-board-export-preview-notice]")).toBeVisible();
  const routePreview = await downloadBoard(page, testInfo, "route-preview-excluded");
  expectSameBoard(routePreview.source, unrouted.boards[0]);
  expect(routePreview.source.tracks).toHaveLength(1);
  expect(routePreview.source.vias).toHaveLength(0);
  expect(await savedProject(page)).toEqual(unrouted);
  await workspace.getByRole("button", { name: "Cancel route" }).press("Enter");
  await workspace.getByRole("button", { name: "Return to circuit" }).click();
  await expect(studio).toHaveAttribute("data-component-count", "0");
  await noErrors();
});
