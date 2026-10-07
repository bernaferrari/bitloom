import { validateBoard } from "./boardValidation";
import { inspectBoard } from "./boardInspection";
import { deriveBoardGeometry } from "./boardGeometry";
import {
  copperLayerMap,
  kicadBaseName,
  kicadExtentInRange,
  kicadPadInRange,
  KICAD_MAX_MM,
} from "./kicadBoardPrimitives";
import { kicadBoardProblems } from "./kicadBoardGuards";
import { formatKiCadBoard, formatKiCadProject, formatKiCadRules } from "./kicadBoardFormat";
import type { KiCadBoardExportResult } from "./kicadBoardTypes";

/** Pure, one-way physical exchange. Logical gates are never assigned invented package pins. */
export function exportKiCadBoard(input: unknown): KiCadBoardExportResult {
  const validation = validateBoard(input);
  if (!validation.ok)
    return {
      ok: false,
      diagnostics: validation.error.map((issue) => ({
        code: "invalid-board",
        severity: "error",
        path: issue.path,
        message: issue.message,
      })),
    };
  const board = validation.value;
  const diagnostics = kicadBoardProblems(board);
  if (diagnostics.length) return { ok: false, diagnostics };
  const geometry = deriveBoardGeometry(board);
  if (geometry.thicknessMm > KICAD_MAX_MM)
    diagnostics.push({
      code: "unsupported-range",
      severity: "error",
      path: "stackup",
      message:
        "The total board thickness exceeds KiCad's coordinate range. No layers were removed or scaled.",
    });
  // Local coordinates can be in range while transformed pads overflow KiCad's world coordinates.
  for (const pad of geometry.pads) {
    if (!kicadPadInRange(pad))
      diagnostics.push({
        code: "unsupported-range",
        severity: "error",
        path: `devices.${pad.deviceId}`,
        message:
          "A transformed pad or its copper extent exceeds KiCad's coordinate range. Move this device explicitly before exporting.",
      });
  }
  for (const track of board.tracks)
    if (track.pointsMm.some((point) => !kicadExtentInRange(point, track.widthMm / 2)))
      diagnostics.push({
        code: "unsupported-range",
        severity: "error",
        path: `tracks.${track.id}`,
        message:
          "A track's copper extent exceeds KiCad's coordinate range. No route was clipped or scaled.",
      });
  for (const via of board.vias)
    if (!kicadExtentInRange(via.positionMm, via.padDiameterMm / 2))
      diagnostics.push({
        code: "unsupported-range",
        severity: "error",
        path: `vias.${via.id}`,
        message:
          "A via's copper extent exceeds KiCad's coordinate range. No annulus was clipped or scaled.",
      });
  if (diagnostics.length) return { ok: false, diagnostics };
  const inspection = inspectBoard(board);
  for (const issue of inspection.issues)
    diagnostics.push({
      code: "source-inspection",
      severity: "warning",
      path: issue.objectIds.join(", "),
      message: issue.message,
    });
  diagnostics.push(
    {
      code: "no-mask-paste-model",
      severity: "warning",
      path: "footprints",
      message:
        "The source has no solder-mask or paste geometry. None was invented; define and check these in KiCad before fabrication.",
    },
    {
      code: "no-3d-models",
      severity: "warning",
      path: "devices",
      message:
        "Footprints are embedded source pad geometry, without verified library or 3D package models. Measured body envelopes remain metadata.",
    },
    {
      code: "unverified-material-properties",
      severity: "warning",
      path: "stackup",
      message:
        "Material names and thicknesses are transferred. The source does not specify lamination process, dielectric constants or loss tangents; verify KiCad's material defaults before electrical or manufacturing analysis.",
    },
  );
  const logicalBindingCount = board.devices.reduce(
    (sum, device) => sum + device.pinBindings.length,
    0,
  );
  if (logicalBindingCount)
    diagnostics.push({
      code: "logical-binding-metadata",
      severity: "info",
      path: "devices.pinBindings",
      message:
        "Existing logical pin bindings are retained as source metadata. This exchange does not create a KiCad schematic or validate package pin assignments.",
    });
  const copper = board.stackup.filter((layer) => layer.kind === "copper");
  const layerMap = copperLayerMap(copper);
  const baseName = kicadBaseName(board.name);
  const fileName = `${baseName}.kicad_pcb`;
  const content = formatKiCadBoard(board);
  return {
    ok: true,
    fileName,
    content,
    diagnostics,
    files: [
      { fileName, content, kind: "board" },
      { fileName: `${baseName}.kicad_pro`, content: formatKiCadProject(board), kind: "project" },
      { fileName: `${baseName}.kicad_dru`, content: formatKiCadRules(board), kind: "rules" },
    ],
    report: {
      format: "KiCad 9",
      formatVersion: 20241229,
      sourceBoardId: board.id,
      deviceCount: board.devices.length,
      padCount: geometry.pads.length,
      netCount: board.nets.length,
      trackSegmentCount: board.tracks.reduce((sum, track) => sum + track.pointsMm.length - 1, 0),
      viaCount: board.vias.length,
      logicalBindingCount,
      copperLayers: copper.map((layer) => ({
        sourceId: layer.id,
        sourceName: layer.name,
        kicadName: layerMap.get(layer.id)!.name,
      })),
      connectivity: inspection.connectivity,
      issues: inspection.issues,
    },
  };
}

export type {
  KiCadBoardExportCode,
  KiCadBoardExportDiagnostic,
  KiCadBoardExportFile,
  KiCadBoardExportReport,
  KiCadBoardExportResult,
} from "./kicadBoardTypes";
