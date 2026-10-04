import type { Mission, MissionRow } from "./missions";
import type { LocaleId } from "./i18n";

export const COUNTER_DISPLAY_MISSION_ID = "sf.counter-display";

export function counterDisplayTitle(locale: LocaleId): string {
  return locale === "pt-BR" ? "Display do contador" : "Live counter display";
}

/** Exercise every digit, both clock phases, and the return to zero. */
export function counterDisplayMission(): Mission {
  const rows: MissionRow[] = [];
  for (let edge = 0; edge <= 32; edge++) {
    const count = Math.ceil(edge / 2) % 16;
    const out: MissionRow["out"] = {};
    for (let bit = 0; bit < 4; bit++) {
      const value = (count >> bit) & 1 ? "1" : "0";
      out[`Q${bit}`] = value;
      out[`H${bit}`] = value;
    }
    rows.push({ in: { CLK: edge % 2 ? "1" : "0" }, out });
  }
  return {
    id: COUNTER_DISPLAY_MISSION_ID,
    title: counterDisplayTitle("en"),
    desire: "Give your counter a readable face: 0–9, then A–F, then back to 0.",
    goal: "Wire the counter chip’s Q3..Q0 outputs to D3..D0 on the hex display named Count. Keep its clock.",
    hint: "D3 is the top display pin; D0 is the bottom. A–F represent decimal 10–15.",
    blurb: "The same four bits can drive lamps, a number, or an address for an animation.",
    reward: "A working visual counter",
    inputs: ["CLK"], outputs: ["Q0", "Q1", "Q2", "Q3", "H0", "H1", "H2", "H3"],
    rows, scaffold: "living", requirePrediction: false, continuation: "explore",
    domainId: "sequential_timing", kind: "commission",
  };
}
