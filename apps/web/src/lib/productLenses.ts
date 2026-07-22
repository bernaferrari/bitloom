/**
 * Teaching-friendly lens overrides + multi-ISA-friendly exports.
 * Teaching electrons are first-class. Flat sheets are OK.
 */
import {
  type VizLens as BaseVizLens,
  type RepresentationMode,
  type SimMode,
  NORTH_STAR,
  PRODUCT_THESIS,
  REPRESENTATION_MODES,
  SIM_MODES,
  STUDIO_VIEWS,
  BUILD_STAGES,
} from "./productModel";

export type { RepresentationMode, SimMode };
export {
  NORTH_STAR,
  PRODUCT_THESIS,
  REPRESENTATION_MODES,
  SIM_MODES,
  STUDIO_VIEWS,
  BUILD_STAGES,
};

export const FLAT_SHEETS_OK = true;

export type VizLens = BaseVizLens | "teaching_electrons";

export const VIZ_LENSES: {
  id: VizLens;
  title: string;
  legend: string;
  stage: 1 | 2 | 3 | 4;
  default?: boolean;
}[] = [
  {
    id: "logic_propagation",
    title: "Signal propagation",
    legend: "Causality wavefronts — best for “why did this change?”",
    stage: 1,
    default: true,
  },
  {
    id: "teaching_electrons",
    title: "Teaching electrons",
    legend: "Friendly moving dots for intuition. Pedagogical — not particle physics.",
    stage: 1,
  },
  {
    id: "power",
    title: "Power activity",
    legend: "Switching energy / hot nets — dynamic activity, not steady ‘1’ dots.",
    stage: 2,
  },
  {
    id: "instruction_transaction",
    title: "Instructions & transactions",
    legend: "Architectural tokens (instr, cache line) — clearly not electrons.",
    stage: 2,
  },
  {
    id: "conventional_current",
    title: "Conventional current",
    legend: "Higher → lower potential when an analog model exists.",
    stage: 3,
  },
  {
    id: "voltage",
    title: "Voltage",
    legend: "Net color/pattern as voltage with thresholds.",
    stage: 3,
  },
];

export const STAGE1_LENSES = VIZ_LENSES.filter((l) => l.stage <= 2);

export function lensAnimatesFlow(lens: VizLens): boolean {
  return (
    lens === "logic_propagation" ||
    lens === "teaching_electrons" ||
    lens === "power" ||
    (lens as string) === "electron_flow"
  );
}

export function lensFlowDir(lens: VizLens): 1 | -1 {
  if (lens === "teaching_electrons" || (lens as string) === "electron_flow") return -1;
  return 1;
}
export type RepresentationMode = (typeof REPRESENTATION_MODES)[number]["id"] | string;
export type SimMode = (typeof SIM_MODES)[number]["id"] | string;
