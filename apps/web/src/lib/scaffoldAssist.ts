/**
 * Scaffold fading — how much live assist the studio may show.
 */
import type { ScaffoldLevel } from "./foundryCurriculum";

export type AssistLevel = {
  id: ScaffoldLevel | "creative";
  liveValues: boolean;
  allowSim: boolean;
  requirePrediction: boolean;
  probesOnly: boolean;
  whyEnabled: boolean;
  aiEnabled: boolean;
  label: string;
};

export function assistForScaffold(s?: ScaffoldLevel | null): AssistLevel {
  switch (s) {
    case "blueprint":
      return {
        id: "blueprint",
        liveValues: false,
        allowSim: false,
        requirePrediction: false,
        probesOnly: true,
        whyEnabled: false,
        aiEnabled: false,
        label: "Static / closed-tool",
      };
    case "timed":
      // Timed delay missions still need place/wire + optional live toggles;
      // the structure check runs its own timed engine probe.
      return {
        id: "timed",
        liveValues: true,
        allowSim: true,
        requirePrediction: true,
        probesOnly: false,
        whyEnabled: true,
        aiEnabled: false,
        label: "Timed delay probe",
      };
    case "limited":
      return {
        id: "limited",
        liveValues: false,
        allowSim: true,
        requirePrediction: true,
        probesOnly: true,
        whyEnabled: false,
        aiEnabled: false,
        label: "Limited instrumentation",
      };
    case "predict":
      return {
        id: "predict",
        liveValues: true,
        allowSim: true,
        requirePrediction: true,
        probesOnly: false,
        whyEnabled: true,
        aiEnabled: true,
        label: "Prediction lock",
      };
    case "delayed":
      return {
        id: "delayed",
        liveValues: true,
        allowSim: true,
        requirePrediction: true,
        probesOnly: false,
        whyEnabled: false,
        aiEnabled: false,
        label: "Delayed transfer",
      };
    case "living":
    default:
      return {
        id: s ?? "living",
        liveValues: true,
        allowSim: true,
        requirePrediction: false,
        probesOnly: false,
        whyEnabled: true,
        aiEnabled: true,
        label: "Living model",
      };
  }
}

export type PathDifficultyId = "gentle" | "standard" | "hardline";

/**
 * Overlay campaign path difficulty onto scaffold assist.
 * Gentle: more instrumentation. Hardline: predict-first, less AI chrome.
 */
export function assistForPathDifficulty(
  base: AssistLevel,
  difficulty?: PathDifficultyId | null,
): AssistLevel {
  if (!difficulty || difficulty === "standard") return base;
  if (difficulty === "gentle") {
    return {
      ...base,
      liveValues: base.id === "blueprint" ? base.liveValues : true,
      whyEnabled: base.id === "blueprint" ? base.whyEnabled : true,
      aiEnabled: base.id === "blueprint" ? base.aiEnabled : true,
      probesOnly: base.id === "blueprint" || base.id === "limited" ? base.probesOnly : false,
      label: base.id === "living" || base.id === "creative" ? "Living + gentle assist" : base.label,
    };
  }
  // hardline
  return {
    ...base,
    requirePrediction:
      base.id === "blueprint" || base.id === "creative"
        ? base.requirePrediction
        : true,
    aiEnabled: false,
    // Keep why (causal) — MIT-level; strip only AI chrome
    whyEnabled: base.id === "blueprint" ? false : true,
    label:
      base.id === "living" || base.id === "creative"
        ? "Hardline — predict first"
        : base.label,
  };
}
