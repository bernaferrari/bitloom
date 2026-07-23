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
        ? `NEXT = TGT=${opts.tgt} (tomado) · Dispositivo Vivo`
        : `NEXT = TGT=${opts.tgt} (taken) · Living Device`
      : pt
        ? `NEXT = PC+4=${opts.pc + 4} (queda sequencial) · Dispositivo Vivo`
        : `NEXT = PC+4=${opts.pc + 4} (fall-through) · Living Device`,
    blurb: opts.taken
      ? pt
        ? `Controle redireciona o fetch para TGT=${opts.tgt} (NEXT=${next}) no Dispositivo Vivo — pipes pagam redirect/bolha.`
        : `Control steers fetch to TGT=${opts.tgt} (NEXT=${next}) on Living Device — later pipes pay redirect/bubble cost.`
      : pt
        ? `Fetch sequencial NEXT=${next} no Dispositivo Vivo — queda RV até um branch tomado.`
        : `Sequential fetch NEXT=${next} on Living Device — RV fall-through until a taken branch.`,
    title: pt ? "Mux de Próx.-PC · TAKEN" : "Next-PC mux · TAKEN",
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
