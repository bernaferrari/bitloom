/**
 * 2-bit left shift / pass mux — S chooses wire remap (MIT shift spine).
 * Y = S ? {A0, 0} : {A1, A0}
 */

import type { LocaleId } from "./i18n";

export type ShiftSnap = {
  a1: 0 | 1;
  a0: 0 | 1;
  s: 0 | 1;
  y1: 0 | 1;
  y0: 0 | 1;
  formula: string;
  blurb: string;
  title: string;
};

export function shift2(
  a1: 0 | 1,
  a0: 0 | 1,
  s: 0 | 1,
): { y1: 0 | 1; y0: 0 | 1 } {
  if (s) return { y1: a0, y0: 0 };
  return { y1: a1, y0: a0 };
}

export function buildShiftSnap(
  a1: 0 | 1,
  a0: 0 | 1,
  s: 0 | 1,
  locale: LocaleId = "en",
): ShiftSnap {
  const pt = locale === "pt-BR";
  const { y1, y0 } = shift2(a1, a0, s);
  return {
    a1,
    a0,
    s,
    y1,
    y0,
    formula: s
      ? pt
        ? "Y={A0,0}  (<<1, zero fill) · Dispositivo Vivo"
        : "Y={A0,0}  (<<1, zero fill) · Living Device"
      : pt
        ? "Y={A1,A0}  (pass) · Dispositivo Vivo"
        : "Y={A1,A0}  (pass) · Living Device",
    blurb: s
      ? pt
        ? "Shift left é fiação no Dispositivo Vivo: alto←low antigo; low←0. Sem ADD na ALU."
        : "Left shift is wiring on Living Device: high←old low; low←0. No ALU add required."
      : pt
        ? "S=0 pass-through no Dispositivo Vivo — mesmos bits, caminho identidade do mux."
        : "S=0 pass-through on Living Device — same bits, identity path of the mux.",
    title: pt ? "Mux de shift 2-bit · fiação" : "2-bit shift mux · wiring",
  };
}

export function isShiftCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (missionId === "sf.shift2") return true;
  // serial shift already has ring coach; this is combinational remap
  return /shift2|barrel|shl/i.test(missionId) && !/uart|ring|shift-reg/i.test(missionId);
}
