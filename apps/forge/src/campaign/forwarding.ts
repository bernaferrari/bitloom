import type { Locale } from "../i18n";
export type ForwardChoice = "" | "raw" | "mem" | "wb";
export type ForwardLab = {
  choices: ForwardChoice[];
  source: string;
  prediction: string;
  explanation: string;
};

export const FORWARD_RUBRIC = "bitloom-forwarding-v1";
export const FORWARD_CRITERIA = [
  { id: "register", name: "Register value" },
  { id: "memory", name: "Memory match" },
  { id: "writeback", name: "Write-back match" },
  { id: "priority", name: "Two matches" },
  { id: "zero", name: "Register x0" },
  { id: "pipeline", name: "Pipeline test" },
  { id: "stale", name: "Detect reversed priority" },
  { id: "dropped", name: "Detect missing write-back" },
] as const;
export const forwardIndex = (src: number, md: number, wd: number) =>
  (src === 0 ? 4 : 0) | (src === md ? 2 : 0) | (src === wd ? 1 : 0);
export const FORWARD_START = "addi x5, x31, 2\nadd x10, x5, x5";
export function initialForwarding(): ForwardLab {
  return { choices: Array(8).fill(""), source: FORWARD_START, prediction: "", explanation: "" };
}
export function readForwarding(input: unknown): ForwardLab {
  const f = input as Partial<ForwardLab> | null;
  if (
    !f ||
    !Array.isArray(f.choices) ||
    f.choices.length !== 8 ||
    !Array.from(f.choices).every((v) => ["", "raw", "mem", "wb"].includes(v)) ||
    typeof f.source !== "string" ||
    f.source.length > 1500 ||
    typeof f.prediction !== "string" ||
    f.prediction.length > 500 ||
    typeof f.explanation !== "string" ||
    f.explanation.length > 2000
  )
    throw Error("forwarding");
  return {
    choices: [...f.choices],
    source: f.source,
    prediction: f.prediction,
    explanation: f.explanation,
  };
}

// The counter also supplies a changing value for the student's test kernel.
// Two passes after first fetch exercise the same pipeline with a warm cache.
export const wrapForwardProgram = (body: string) =>
  "addi x31, x0, 3\nloop:\n" +
  body +
  "\naddi x31, x31, -1\nbne x31, x0, loop\nsw x10, 64(x0)\nhalt";

export const forwardingLabel = (locale: Locale) =>
  ({
    en: "Forwarding lab",
    pt: "Laboratório de encaminhamento",
    fr: "TP de transfert de données",
    hi: "फ़ॉरवर्डिंग प्रयोग",
    "zh-CN": "数据前递实验",
    "zh-TW": "資料前遞實驗",
  })[locale];
