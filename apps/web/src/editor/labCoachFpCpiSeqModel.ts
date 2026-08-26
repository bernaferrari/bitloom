import type { LabCoachTabId } from "../lib/labCoachPolicy";
import { buildFpSnap, nextFpCase, type FpCaseId } from "../lib/fpCoach";
import { buildCpiSnap, nextCpiScenario, type CpiScenarioId } from "../lib/cpiCoach";

export function showFpCoach(tab: LabCoachTabId, snap: unknown): boolean {
  return tab === "fp" && !!snap;
}

export function showCpiCoach(tab: LabCoachTabId, snap: unknown): boolean {
  return tab === "cpi" && !!snap;
}

export function showSeqCoach(tab: LabCoachTabId): boolean {
  return tab === "seq";
}

export function seqBlurbKey(matches: boolean): "coach.seq.dMatchesQ" | "coach.seq.dDiffersQ" {
  return matches ? "coach.seq.dMatchesQ" : "coach.seq.dDiffersQ";
}

export function fpChip(label: string, value: string): string {
  return `${label}=${value}`;
}

export function seqCaptureStatus(template: string, q: 0 | 1): string {
  return template.replace("{q}", String(q));
}

export function nextFpCaseLabel(id: FpCaseId): string {
  return buildFpSnap(nextFpCase(id)).c.label;
}

export function nextCpiFormula(id: CpiScenarioId): string {
  return buildCpiSnap(nextCpiScenario(id)).formula;
}

export type FpFieldBits = { s: string; e: string; f: string };

export function fpFieldBits(fields: FpFieldBits): FpFieldBits {
  return { s: fields.s, e: fields.e, f: fields.f };
}
