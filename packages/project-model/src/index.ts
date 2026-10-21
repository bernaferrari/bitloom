export type {
  CircuitDocument,
  CircuitSummary,
  ComponentInstance,
  ProjectDocument,
  Junction,
  ValidationIssue,
  WireEndpoint,
  WireSegment,
  BusTap,
  ConnectivityMetadata,
} from "./types";
export { migrateCircuitConnectivity, type ConnectivityMigrationReport } from "./connectivity";
export { createEmptyProject, type CreateProjectOptions } from "./create";
export { validateProject } from "./validate";
export { canonicalizeProject, parseProject, serializeCanonical, sortKeysDeep } from "./codec";

export { exportProjectFolder, exportRootCanonical, type ExportedFile } from "./gitExport";
export type {
  BoardPoint, CopperLayer, DielectricLayer, BoardStackupLayer, FootprintPad, BoardFootprint,
  DevicePinBinding, BoardDevice, BoardPinRef, BoardNet, BoardTrack, BoardVia, BoardDocument,
  BoardIssue, BoardLayerGeometry, BoardPadGeometry, BoardGeometry, BoardConnectivity,
} from "./boardTypes";
export { validateBoard } from "./boardValidation";
export { deriveBoardGeometry } from "./boardGeometry";
export { inspectBoard } from "./boardInspection";
export { createBoardCrossingExample } from "./boardExample";
export { canonicalizeBoard } from "./boardCodec";
export { createBoardExchangeZipBytes, type BoardExchangeFile } from "./boardExchangeZip";
export { exportKiCadBoard, type KiCadBoardExportCode, type KiCadBoardExportDiagnostic,
  type KiCadBoardExportFile, type KiCadBoardExportReport, type KiCadBoardExportResult } from "./kicadBoardExport";
