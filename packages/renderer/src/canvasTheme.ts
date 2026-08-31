import type { LogicValue } from "./types";

export type CanvasThemeName = "light" | "dark";

export type CanvasThemeColors = Readonly<{
  bg: string;
  grid: string;
  gridMajor: string;
  wire: string;
  wireSel: string;
  wire1: string;
  wire0: string;
  wireX: string;
  wireZ: string;
  wireBus: string;
  wireSelectionHalo: string;
  componentStroke: string;
  componentSel: string;
  componentHover: string;
  logicFill: string;
  memoryFill: string;
  instrumentFill: string;
  ioFill: string;
  ioActiveFill: string;
  text: string;
  textMuted: string;
  pin: string;
  pin1: string;
  pin0: string;
  pinX: string;
  preview: string;
  previewValid: string;
  previewInvalid: string;
  group: string;
  groupStroke: string;
  marquee: string;
  guide: string;
  ledOn: string;
  ledOff: string;
  bodyFill: string;
  bodyStroke: string;
  valueChip: string;
}>;

const DARK: CanvasThemeColors = {
  bg: "oklch(0.205 0.014 260)",
  grid: "oklch(0.72 0.025 260 / 0.14)",
  gridMajor: "oklch(0.72 0.025 260 / 0.24)",
  wire: "oklch(0.68 0.028 260)",
  wireSel: "oklch(0.78 0.13 260)",
  wire1: "oklch(0.73 0.13 155)",
  wire0: "oklch(0.5 0.02 260)",
  wireX: "oklch(0.82 0.14 88)",
  wireZ: "oklch(0.7 0.13 265)",
  wireBus: "oklch(0.72 0.1 200)",
  wireSelectionHalo: "oklch(0.72 0.11 260 / 0.2)",
  componentStroke: "oklch(0.43 0.02 260)",
  componentSel: "oklch(0.72 0.14 260)",
  componentHover: "oklch(0.72 0.075 255)",
  logicFill: "oklch(0.29 0.035 255)",
  memoryFill: "oklch(0.29 0.035 305)",
  instrumentFill: "oklch(0.29 0.03 190)",
  ioFill: "oklch(0.27 0.014 260)",
  ioActiveFill: "oklch(0.31 0.045 175)",
  text: "oklch(0.94 0.01 260)",
  textMuted: "oklch(0.69 0.025 260)",
  pin: "oklch(0.55 0.025 260)",
  pin1: "oklch(0.73 0.13 155)",
  pin0: "oklch(0.5 0.02 260)",
  pinX: "oklch(0.82 0.14 88)",
  preview: "oklch(0.72 0.12 260 / 0.42)",
  previewValid: "oklch(0.75 0.14 165)",
  previewInvalid: "oklch(0.7 0.18 25)",
  group: "oklch(0.72 0.08 260 / 0.025)",
  groupStroke: "oklch(0.72 0.035 260 / 0.24)",
  marquee: "oklch(0.72 0.12 260 / 0.12)",
  guide: "oklch(0.75 0.12 260 / 0.72)",
  ledOn: "oklch(0.76 0.13 175)",
  ledOff: "oklch(0.3 0.018 260)",
  bodyFill: "oklch(0.245 0.016 260)",
  bodyStroke: "oklch(0.43 0.02 260)",
  valueChip: "oklch(0.16 0.012 260 / 0.9)",
};

const LIGHT: CanvasThemeColors = {
  bg: "oklch(0.977 0.005 260)",
  grid: "oklch(0.46 0.018 260 / 0.1)",
  gridMajor: "oklch(0.46 0.018 260 / 0.18)",
  wire: "oklch(0.52 0.03 260)",
  wireSel: "oklch(0.57 0.18 260)",
  wire1: "oklch(0.57 0.14 155)",
  wire0: "oklch(0.63 0.018 260)",
  wireX: "oklch(0.62 0.15 70)",
  wireZ: "oklch(0.57 0.18 265)",
  wireBus: "oklch(0.52 0.11 200)",
  wireSelectionHalo: "oklch(0.57 0.16 260 / 0.16)",
  componentStroke: "oklch(0.79 0.012 260)",
  componentSel: "oklch(0.57 0.18 260)",
  componentHover: "oklch(0.62 0.11 255)",
  logicFill: "oklch(0.94 0.035 255)",
  memoryFill: "oklch(0.945 0.03 305)",
  instrumentFill: "oklch(0.945 0.03 190)",
  ioFill: "oklch(0.985 0.004 260)",
  ioActiveFill: "oklch(0.94 0.045 175)",
  text: "oklch(0.24 0.018 260)",
  textMuted: "oklch(0.49 0.025 260)",
  pin: "oklch(0.62 0.02 260)",
  pin1: "oklch(0.57 0.14 155)",
  pin0: "oklch(0.63 0.018 260)",
  pinX: "oklch(0.62 0.15 70)",
  preview: "oklch(0.57 0.16 260 / 0.36)",
  previewValid: "oklch(0.5 0.13 165)",
  previewInvalid: "oklch(0.52 0.19 25)",
  group: "oklch(0.57 0.1 260 / 0.018)",
  groupStroke: "oklch(0.5 0.03 260 / 0.2)",
  marquee: "oklch(0.57 0.16 260 / 0.1)",
  guide: "oklch(0.57 0.16 260 / 0.68)",
  ledOn: "oklch(0.64 0.14 165)",
  ledOff: "oklch(0.91 0.008 260)",
  bodyFill: "oklch(1 0 0)",
  bodyStroke: "oklch(0.79 0.012 260)",
  valueChip: "oklch(0.96 0.008 260 / 0.96)",
};

const INVERTING_GATE_IDS = new Set(["C-NOT", "C-NAND", "C-NOR", "C-XNOR"]);
const LOGIC_COMPONENT_IDS = new Set([
  "C-CLOCK",
  "C-NOT",
  "C-AND",
  "C-OR",
  "C-XOR",
  "C-XNOR",
  "C-NAND",
  "C-NOR",
]);
const MEMORY_COMPONENT_IDS = new Set(["C-REGISTER", "C-DFF", "C-TFF", "C-JKFF", "C-LATCH"]);
const IO_CARD_IDS = new Set(["C-INPUT", "C-OUTPUT", "C-LED"]);

export function canvasThemeColors(theme: CanvasThemeName): CanvasThemeColors {
  return { ...(theme === "light" ? LIGHT : DARK) };
}

export function signalColor(
  colors: CanvasThemeColors,
  value?: LogicValue,
  fallback?: string,
): string {
  if (typeof value === "string" && value.length > 1) {
    if (value.includes("X")) return colors.wireX;
    if (value.includes("Z")) return colors.wireZ;
    if (/^0+$/.test(value)) return colors.wire0;
    return colors.wireBus;
  }
  if (value === "1") return colors.wire1;
  if (value === "0") return colors.wire0;
  if (value === "X") return colors.wireX;
  if (value === "Z") return colors.wireZ;
  return fallback ?? colors.wire;
}

export function portColor(colors: CanvasThemeColors, value?: LogicValue): string {
  if (typeof value === "string" && value.length > 1) return signalColor(colors, value, colors.pin);
  if (value === "1") return colors.pin1;
  if (value === "0") return colors.pin0;
  if (value === "X" || value === "Z") return colors.pinX;
  return colors.pin;
}

export function componentFillColor(colors: CanvasThemeColors, typeId?: string): string {
  if (typeId && LOGIC_COMPONENT_IDS.has(typeId)) return colors.logicFill;
  if (typeId && MEMORY_COMPONENT_IDS.has(typeId)) return colors.memoryFill;
  if (typeId && IO_CARD_IDS.has(typeId)) return colors.ioFill;
  if (typeId?.startsWith("C-")) return colors.instrumentFill;
  return colors.bodyFill;
}

export function hasIntegratedInversionPort(typeId: string): boolean {
  return INVERTING_GATE_IDS.has(typeId);
}
