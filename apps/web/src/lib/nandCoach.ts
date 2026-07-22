/**
 * NAND / De Morgan coach — Y=¬(A∧B)=¬A∨¬B (MIT bool + Gate-1 boss).
 */

import type { LocaleId } from "./i18n";

export type NandSnap = {
  a: 0 | 1;
  b: 0 | 1;
  nand: 0 | 1;
  demorgan: 0 | 1;
  match: boolean;
  formula: string;
  blurb: string;
  title: string;
};

export function bitNand(a: 0 | 1, b: 0 | 1): 0 | 1 {
  return (a && b ? 0 : 1) as 0 | 1;
}

export function bitOrNot(a: 0 | 1, b: 0 | 1): 0 | 1 {
  return (!a || !b ? 1 : 0) as 0 | 1;
}

export function buildNandSnap(
  a: 0 | 1,
  b: 0 | 1,
  locale: LocaleId = "en",
): NandSnap {
  const pt = locale === "pt-BR";
  const nand = bitNand(a, b);
  const demorgan = bitOrNot(a, b);
  return {
    a,
    b,
    nand,
    demorgan,
    match: nand === demorgan,
    formula: "Y=¬(A∧B) = ¬A∨¬B",
    blurb:
      nand === 0
        ? pt
          ? "Ambos 1 → NAND 0. Só a linha tudo-verdadeiro mata a saída."
          : "Both 1 → NAND 0. Only the all-true row kills the output."
        : pt
          ? "Pelo menos um 0 → NAND 1. De Morgan empurra bolha: OR dos inputs invertidos."
          : "At least one 0 → NAND 1. De Morgan bubble-push: OR of inverted inputs.",
    title: pt ? "NAND · De Morgan" : "NAND · De Morgan",
  };
}

export function isNandCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.gate1-boss" ||
    missionId === "sf.cmos-nand" ||
    missionId === "sf.and"
  ) {
    return true;
  }
  return /nand|de.?morgan|gate1-boss/i.test(missionId);
}
