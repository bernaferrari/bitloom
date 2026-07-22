/**
 * Next-PC mux coach — taken branch steers PC (MIT control / hazard root).
 * NEXT = TAKEN ? TGT : PC+4
 */

import type { LocaleId } from "./i18n";

export type BranchPcSnap = {
  pc: number;
  tgt: number;
  taken: boolean;
  next: number;
  formula: string;
  blurb: string;
  title: string;
};

export function nextPc(pc: number, tgt: number, taken: boolean): number {
  return taken ? tgt : pc + 4;
}

export function buildBranchPcSnap(opts: {
  pc: number;
  tgt: number;
  taken: boolean;
  locale?: LocaleId;
}): BranchPcSnap {
  const pt = opts.locale === "pt-BR";
  const next = nextPc(opts.pc, opts.tgt, opts.taken);
  return {
    pc: opts.pc,
    tgt: opts.tgt,
    taken: opts.taken,
    next,
    formula: opts.taken
      ? pt
        ? "NEXT = TGT (tomado)"
        : "NEXT = TGT (taken)"
      : pt
        ? "NEXT = PC+4 (queda sequencial)"
        : "NEXT = PC+4 (fall-through)",
    blurb: opts.taken
      ? pt
        ? "Controle redireciona o fetch para o alvo — pipes depois pagam custo de redirect / bolha."
        : "Control steers fetch to the target — later pipes pay a redirect / bubble cost."
      : pt
        ? "Fetch sequencial — mesma ideia da queda sequencial RV até um branch tomado."
        : "Sequential fetch — same idea as RV fall-through until a taken branch.",
    title: pt ? "Mux de Próx.-PC" : "Next-PC mux",
  };
}

export function isBranchPcCoachMission(
  missionId: string | null | undefined,
): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.branch-pc" ||
    missionId === "sf.rv32i-build" ||
    missionId === "sf.pipe-hazard"
  ) {
    return true;
  }
  return /branch-pc|next-pc|taken/i.test(missionId);
}
