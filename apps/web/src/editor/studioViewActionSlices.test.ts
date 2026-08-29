import { describe, expect, it } from "vitest";
import { createStudioImportExportActions } from "./studioImportExportActions";
import { createStudioLeftoverSelectionActions } from "./studioLeftoverSelectionActions";
import { createStudioSelectionActions } from "./studioSelectionActions";
import { createStudioVersionActions } from "./studioVersionActions";

describe("studio view action slices", () => {
  const versionActions = createStudioVersionActions({} as never);
  const selectionActions = createStudioSelectionActions({} as never);
  const leftoverSelection = createStudioLeftoverSelectionActions({} as never);
  const importExport = createStudioImportExportActions({} as never);

  it("exposes the version action names", () => {
    expect(versionActions).toEqual(
      expect.objectContaining({
        saveNamedVersion: expect.any(Function),
        compareNamedVersion: expect.any(Function),
        restoreNamedVersion: expect.any(Function),
        saveVersion: expect.any(Function),
      }),
    );
  });

  it("exposes the import/export action names", () => {
    expect(importExport).toEqual(
      expect.objectContaining({
        exportVhdl: expect.any(Function),
        exportVerilog: expect.any(Function),
        exportGit: expect.any(Function),
        importCircFile: expect.any(Function),
        onImportFile: expect.any(Function),
        scalarHdlCodeOrReport: expect.any(Function),
      }),
    );
  });

  it("exposes the leftover selection action names", () => {
    expect(leftoverSelection).toEqual(
      expect.objectContaining({
        onCanvasContextMenu: expect.any(Function),
        duplicateSelection: expect.any(Function),
        deleteSelection: expect.any(Function),
        cutSelection: expect.any(Function),
        alignSelection: expect.any(Function),
        distributeSelection: expect.any(Function),
      }),
    );
  });

  it("exposes the selection action names", () => {
    expect(selectionActions).toEqual(
      expect.objectContaining({
        rotateSelection: expect.any(Function),
        groupSelection: expect.any(Function),
        copySelection: expect.any(Function),
        ungroupSelection: expect.any(Function),
        flipSelection: expect.any(Function),
        snapSelectionToGrid: expect.any(Function),
      }),
    );
  });

  it("does not attach runMissionCheckRef to any slice", () => {
    expect(versionActions).not.toHaveProperty("runMissionCheckRef");
    expect(selectionActions).not.toHaveProperty("runMissionCheckRef");
    expect(leftoverSelection).not.toHaveProperty("runMissionCheckRef");
    expect(importExport).not.toHaveProperty("runMissionCheckRef");
  });
});
