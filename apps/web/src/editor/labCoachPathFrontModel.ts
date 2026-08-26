import type { LabCoachTabId } from "../lib/labCoachPolicy";

export function showNandCoach(tab: LabCoachTabId, snap: unknown): boolean {
  return tab === "nand" && !!snap;
}

export function showSynCoach(tab: LabCoachTabId, snap: unknown): boolean {
  return tab === "syn" && !!snap;
}

export function showRunCoach(tab: LabCoachTabId, snap: unknown): boolean {
  return tab === "run" && !!snap;
}

export function showSuCoach(tab: LabCoachTabId, snap: unknown): boolean {
  return tab === "su" && !!snap;
}

export function matchAttr(match: boolean): "1" | "0" {
  return match ? "1" : "0";
}

export function nandBoth1Note(): string {
  return "Both 1 — only row that kills NAND";
}

export function nandGateLine(nand: string | number): string {
  return `NOT(A AND B)=${nand}`;
}

export function nandDeMorganLine(demorgan: string | number): string {
  return `NOT A OR NOT B=${demorgan}`;
}

export function runArmedAttr(armed: boolean): "1" | "0" {
  return armed ? "1" : "0";
}

export function toggleRunMode(mode: string): "pipe5" | "single" {
  return mode === "single" ? "pipe5" : "single";
}

export function runModeToggleNote(): string {
  return "Mode toggled — run again";
}

export function cpiLabel(cpi: number): string {
  return `CPI ${cpi.toFixed(2)}`;
}
