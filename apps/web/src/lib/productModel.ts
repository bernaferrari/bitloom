export type VizLens =
  | "logic_propagation"
  | "teaching_electrons"
  | "conventional_current"
  | "voltage"
  | "power"
  | "instruction_transaction"
  | "electron_flow";

export type RepresentationMode =
  "structured_native" | "imported_synthesizable" | "behavioral_blackbox";
export type SimMode =
  "ideal_logic" | "four_state" | "timed_gate" | "fast_rtl" | "arch_transaction" | "analog_mixed";

export const NORTH_STAR =
  "Nothing is merely drawn. Everything can run, react, be opened, be explained, be tested, be replaced, and become a tool for building the next thing.";
export const PRODUCT_THESIS = "A living pocket computer of black boxes you open and replace.";
export const FLAT_SHEETS_OK = true;
export const BUILD_STAGES = [] as const;
export const STUDIO_VIEWS = [] as const;
export const REPRESENTATION_MODES: { id: RepresentationMode; title: string; blurb: string }[] = [
  {
    id: "structured_native",
    title: "Structured native",
    blurb: "Editable visually and textually.",
  },
  {
    id: "imported_synthesizable",
    title: "Imported synthesizable",
    blurb: "Inspectable hierarchy.",
  },
  { id: "behavioral_blackbox", title: "Behavioral", blurb: "Black box with ports." },
];
export const SIM_MODES: { id: SimMode; title: string; blurb: string; stage: 1 | 2 | 3 | 4 }[] = [
  { id: "four_state", title: "Four-state", blurb: "0/1/X/Z", stage: 1 },
];
export const VIZ_LENSES: {
  id: VizLens;
  title: string;
  legend: string;
  stage: 1 | 2 | 3 | 4;
  default?: boolean;
}[] = [
  {
    id: "logic_propagation",
    title: "Signal",
    legend: "Causality wavefronts",
    stage: 1,
    default: true,
  },
  { id: "teaching_electrons", title: "Dots", legend: "Teaching particles", stage: 1 },
  { id: "power", title: "Power", legend: "Switching activity", stage: 2 },
  { id: "instruction_transaction", title: "Instr", legend: "Architectural tokens", stage: 2 },
];
