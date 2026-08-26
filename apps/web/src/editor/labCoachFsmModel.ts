import type { LabCoachTabId } from "../lib/labCoachPolicy";

export function showFsmCoach(tab: LabCoachTabId, snap: unknown): boolean {
  return tab === "fsm" && !!snap;
}

export function fsmStateLine(stateId: string, input: string): { stateId: string; input: string } {
  return { stateId, input };
}

export function fsmStepStatus(note: string | undefined, y: string, yEquals: string): string {
  return note || yEquals.replace("{y}", String(y));
}

export function fsmTraceAppend(trace: readonly string[], line: string, keep = 6): string[] {
  return [...trace.slice(-keep), line];
}
