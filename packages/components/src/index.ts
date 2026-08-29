export type { ComponentDef, PinDef, PinDirection } from "./types";
export {
  P0_CATALOG,
  getComponentDef,
  listPalette,
  INSTRUMENT_TYPE_IDS,
  isInstrumentType,
} from "./catalog";
export * from "./studioExtras";
export {
  componentSimulationCapability,
  productionSimulationCapabilityMatrix,
  type ComponentSimulationCapability,
} from "./capability";
