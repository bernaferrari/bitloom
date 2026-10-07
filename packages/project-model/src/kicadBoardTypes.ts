import type { BoardConnectivity, BoardIssue } from "./boardTypes";

export type KiCadBoardExportCode =
  | "invalid-board"
  | "unsupported-layer-count"
  | "unsupported-pad-span"
  | "unsupported-smd-layer"
  | "unsupported-precision"
  | "unsupported-range"
  | "unsupported-string"
  | "duplicate-net-name"
  | "source-inspection"
  | "no-mask-paste-model"
  | "no-3d-models"
  | "unverified-material-properties"
  | "logical-binding-metadata";

export type KiCadBoardExportDiagnostic = Readonly<{
  code: KiCadBoardExportCode;
  severity: "error" | "warning" | "info";
  path: string;
  message: string;
}>;

export type KiCadBoardExportFile = Readonly<{
  fileName: string;
  content: string;
  kind: "board" | "project" | "rules";
}>;

export type KiCadBoardExportReport = Readonly<{
  format: "KiCad 9";
  formatVersion: 20241229;
  sourceBoardId: string;
  deviceCount: number;
  padCount: number;
  netCount: number;
  trackSegmentCount: number;
  viaCount: number;
  logicalBindingCount: number;
  copperLayers: readonly Readonly<{ sourceId: string; sourceName: string; kicadName: string }>[];
  connectivity: readonly BoardConnectivity[];
  issues: readonly BoardIssue[];
}>;

export type KiCadBoardExportResult =
  | Readonly<{
      ok: true;
      /** The board file alone omits rules. Keep all files together with their shared basename. */
      fileName: string;
      content: string;
      files: readonly KiCadBoardExportFile[];
      report: KiCadBoardExportReport;
      diagnostics: readonly KiCadBoardExportDiagnostic[];
    }>
  | Readonly<{ ok: false; diagnostics: readonly KiCadBoardExportDiagnostic[] }>;
