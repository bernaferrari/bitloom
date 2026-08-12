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
export {
  canonicalizeProject,
  parseProject,
  serializeCanonical,
  sortKeysDeep,
} from "./codec";

export { exportProjectFolder, exportRootCanonical, type ExportedFile } from "./gitExport";
