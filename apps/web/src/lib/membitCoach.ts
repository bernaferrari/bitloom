/**
 * Write-enable memory bit — load vs hold on posedge (MIT mem/seq spine).
 * D_next = (WE ∧ D_in) ∨ (¬WE ∧ Q)
 */

import type { LocaleId } from "./i18n";

export type MembitSnap = {
  we: 0 | 1;
  din: 0 | 1;
  q: 0 | 1;
  dNext: 0 | 1;
  formula: string;
  blurb: string;
  title: string;
  lastOp: string;
};

export function membitDNext(we: 0 | 1, din: 0 | 1, q: 0 | 1): 0 | 1 {
  return (we ? din : q) as 0 | 1;
}

export function buildMembitSnap(opts: {
  we: 0 | 1;
  din: 0 | 1;
  q: 0 | 1;
  lastOp?: string;
  locale?: LocaleId;
}): MembitSnap {
  const pt = opts.locale === "pt-BR";
  const dNext = membitDNext(opts.we, opts.din, opts.q);
  return {
    we: opts.we,
    din: opts.din,
    q: opts.q,
    dNext,
    formula: "D=(WE∧Din)∨(¬WE∧Q)",
    blurb: opts.we
      ? pt
        ? `WE=1 · próxima borda de subida carrega Din=${opts.din} (sobrescreve).`
        : `WE=1 · next posedge loads Din=${opts.din} (overwrite).`
      : pt
        ? `WE=0 · próxima borda de subida segura Q=${opts.q} (recircula).`
        : `WE=0 · next posedge holds Q=${opts.q} (recirculate).`,
    title: pt ? "Bit com habilitação de escrita" : "Write-enable bit",
    lastOp: opts.lastOp ?? "idle",
  };
}

export function isMembitCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (missionId === "sf.mem-bit" || missionId === "sf.reg-hold") return true;
  return /mem-bit|write-?enable|reg-hold/i.test(missionId);
}
