import { membitDNext } from "../lib/membitCoach";

export const ALU_LANES = ["XOR", "OR", "AND", "ADD"] as const;

export function bumpNpcPc(pc: number): number {
  return pc + 4;
}

export function bumpNpcTgt(tgt: number): number {
  return tgt + 0x10;
}

export function npcModeLabel(taken: boolean): "taken" | "seq" {
  return taken ? "taken" : "seq";
}

export function npcForceTakenStatus(): string {
  return "Taken — NEXT must equal TGT";
}

export function shiftModeLabel(s: 0 | 1): "<<1" | "pass" {
  return s ? "<<1" : "pass";
}

export function shiftDemo(): { a1: 1; a0: 1; s: 1; status: string } {
  return { a1: 1, a0: 1, s: 1, status: "<<1 of 11 → Y=10 (zero fill LSB)" };
}

export function memClockResult(
  we: 0 | 1,
  din: 0 | 1,
  q: 0 | 1,
  faceLiving: (s: string) => string,
): { q: 0 | 1; last: string; status: string } {
  return {
    q: membitDNext(we, din, q),
    last: faceLiving(we ? "load" : "hold"),
    status: we ? "Loaded Din on posedge" : "Held Q on posedge",
  };
}

export function memHoldDemo(): { we: 0; din: 1; status: string } {
  return { we: 0, din: 1, status: "WE=0 · Din ignored — next edge holds Q" };
}

export function nextRfSel(sel: number, width: number): number {
  return (sel + 1) % width;
}

export function labCoachAluLaneOn(op: number, lane: number): boolean {
  return op === lane;
}

export function labCoachMemDNextLabel(dNext: 0 | 1): string {
  return `D→${dNext}`;
}
