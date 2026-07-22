/**
 * Majority / PLA-SOP coach — Y=AB+AC+BC with live minterms (MIT boolean/PLA spine).
 */

import type { LocaleId } from "./i18n";

export type MajInputs = { a: 0 | 1; b: 0 | 1; c: 0 | 1 };

export type MajTerm = {
  id: "AB" | "AC" | "BC";
  on: boolean;
  expr: string;
};

export type MajRow = {
  a: 0 | 1;
  b: 0 | 1;
  c: 0 | 1;
  y: 0 | 1;
  active: boolean;
};

export type MajSnap = {
  inputs: MajInputs;
  y: 0 | 1;
  terms: MajTerm[];
  sop: string;
  onesCount: number;
  rows: MajRow[];
  blurb: string;
  title: string;
  plaLine: string;
};

export function majorityY(i: MajInputs): 0 | 1 {
  const n = i.a + i.b + i.c;
  return n >= 2 ? 1 : 0;
}

export function majorityTerms(i: MajInputs): MajTerm[] {
  return [
    { id: "AB", expr: "AB", on: !!(i.a && i.b) },
    { id: "AC", expr: "AC", on: !!(i.a && i.c) },
    { id: "BC", expr: "BC", on: !!(i.b && i.c) },
  ];
}

export function buildMajSnap(
  inputs: MajInputs,
  locale: LocaleId = "en",
): MajSnap {
  const pt = locale === "pt-BR";
  const y = majorityY(inputs);
  const terms = majorityTerms(inputs);
  const onesCount = inputs.a + inputs.b + inputs.c;
  const rows: MajRow[] = [];
  for (let m = 0; m < 8; m++) {
    const a = ((m >> 2) & 1) as 0 | 1;
    const b = ((m >> 1) & 1) as 0 | 1;
    const c = (m & 1) as 0 | 1;
    const yy = majorityY({ a, b, c });
    rows.push({
      a,
      b,
      c,
      y: yy,
      active: a === inputs.a && b === inputs.b && c === inputs.c,
    });
  }
  const firing = terms.filter((t) => t.on).map((t) => t.expr);
  let blurb = pt
    ? "Maioria: pelo menos dois 1s. Cobertura SOP são três produtos — o plano AND da PLA adora isso."
    : "Majority: at least two 1s. SOP cover is three products — PLA's AND plane loves this.";
  if (onesCount >= 2) {
    blurb = pt
      ? `Y=1 · produtos ativos: ${firing.join(" ∨ ") || "—"}. Plano OR afirma.`
      : `Y=1 · products firing: ${firing.join(" ∨ ") || "—"}. OR plane asserts.`;
  } else if (onesCount === 1) {
    blurb = pt
      ? "Só um 1 — nenhum produto ON. Precisa de um segundo voto."
      : "Only one 1 — no product term ON. Need a second vote.";
  } else {
    blurb = pt
      ? "Tudo zero — plano silencioso. Vire dois inputs para ver AB/AC/BC acenderem."
      : "All zero — silent plane. Flip two inputs to see AB/AC/BC light up.";
  }

  return {
    inputs,
    y,
    terms,
    sop: "AB + AC + BC",
    onesCount,
    rows,
    blurb,
    title: pt ? "Maioria · PLA SOP" : "Majority · PLA SOP",
    plaLine: `AND:{${terms.map((t) => `${t.expr}=${t.on ? 1 : 0}`).join(",")}} → OR → Y=${y}`,
  };
}

export function toggleMajInput(
  inputs: MajInputs,
  key: keyof MajInputs,
): MajInputs {
  return { ...inputs, [key]: inputs[key] ? 0 : 1 };
}

export function isMajorityCoachMission(
  missionId: string | null | undefined,
): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.pla-sop" ||
    missionId === "sf.kmap2" ||
    missionId === "sf.gate1-boss"
  ) {
    return true;
  }
  return /pla|majority|sop/i.test(missionId);
}
