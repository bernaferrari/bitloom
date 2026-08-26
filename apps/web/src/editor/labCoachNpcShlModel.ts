import type { LabCoachTabId } from "../lib/labCoachPolicy";

export function showNpcCoach(tab: LabCoachTabId, snap: unknown): boolean {
  return tab === "npc" && !!snap;
}

export function showShlCoach(tab: LabCoachTabId, snap: unknown): boolean {
  return tab === "shl" && !!snap;
}

export function hexWord(value: number): string {
  return `0x${value.toString(16)}`;
}

export function npcSeqAddr(pc: number): string {
  return hexWord(pc + 4);
}

export function takenBit(taken: boolean): 0 | 1 {
  return taken ? 1 : 0;
}

export function wirePair(hi: 0 | 1, lo: 0 | 1): string {
  return `${hi}${lo}`;
}
