import type { LabCoachTabId } from "../lib/labCoachPolicy";

export function showDpCoach(tab: LabCoachTabId, snap: unknown): boolean {
  return tab === "dp" && !!snap;
}

export function showCntCoach(tab: LabCoachTabId, snap: unknown): boolean {
  return tab === "cnt" && !!snap;
}

export function showEdgeCoach(tab: LabCoachTabId, snap: unknown): boolean {
  return tab === "edge" && !!snap;
}

export function showRipCoach(tab: LabCoachTabId, snap: unknown): boolean {
  return tab === "rip" && !!snap;
}

export function showHdlCoach(tab: LabCoachTabId, snap: unknown): boolean {
  return tab === "hdl" && !!snap;
}

export function dpActiveAttr(on: boolean): "1" | "0" {
  return on ? "1" : "0";
}

export function counterResetNote(): string {
  return "Counter reset";
}

export function counterWrapNote(): string {
  return "Armed at max — next +1 wraps to 0";
}

export function edgeClockStatus(pulsed: boolean): string {
  return pulsed ? "Rise pulse then Q←A" : "Sampled A into Q";
}

export function edgeLastOp(pulsed: boolean): "pulsed" | "sampled" {
  return pulsed ? "pulsed" : "sampled";
}

export function edgeResetNote(): string {
  return "Edge detector reset";
}

export function edgeRiseNote(): string {
  return "A rose while Q=0 — Y should pulse";
}

export function rippleMaxNote(): string {
  return "Max nibble — watch Cout";
}

export function bitChip(prefix: string, index: number, value: string): string {
  return `${prefix}${index}=${value}`;
}
