/**
 * IEEE-ish float compare coach — sign/exp/frac + order pitfalls (MIT numeric/digital).
 * Case-driven pedagogy (not a full FPU).
 */

import type { LocaleId } from "./i18n";

export type FpCaseId =
  | "neg_vs_pos"
  | "neg_mags"
  | "plus_minus_zero"
  | "nan"
  | "inf";

export type FpCase = {
  id: FpCaseId;
  label: string;
  a: string;
  b: string;
  /** integer bit-pattern order (as if signed int reinterpret) */
  intOrder: "<" | ">" | "=" | "unordered";
  /** IEEE totalOrder / compare relation teaching */
  ieeeOrder: "<" | ">" | "=" | "unordered";
  fieldsA: { s: string; e: string; f: string };
  fieldsB: { s: string; e: string; f: string };
  blurb: string;
};

type FpCaseBase = Omit<FpCase, "label" | "blurb"> & {
  labelEn: string;
  labelPt: string;
  blurbEn: string;
  blurbPt: string;
};

const FP_BASE: FpCaseBase[] = [
  {
    id: "neg_vs_pos",
    labelEn: "−1 vs +1",
    labelPt: "−1 vs +1",
    a: "−1.0",
    b: "+1.0",
    intOrder: ">",
    ieeeOrder: "<",
    fieldsA: { s: "1", e: "01111111", f: "000…" },
    fieldsB: { s: "0", e: "01111111", f: "000…" },
    blurbEn:
      "Integer/sign-magnitude bit compare can rank −1 above +1 on Living Device. IEEE compare uses signed magnitude of fields — negatives are less.",
    blurbPt:
      "Comparar bits como int/sign-magnitude pode ranquear −1 acima de +1 no Dispositivo Vivo. IEEE usa magnitude com sinal dos campos — negativos são menores.",
  },
  {
    id: "neg_mags",
    labelEn: "−3 vs −1",
    labelPt: "−3 vs −1",
    a: "−3.0",
    b: "−1.0",
    intOrder: "<",
    ieeeOrder: "<",
    fieldsA: { s: "1", e: "10000000", f: "100…" },
    fieldsB: { s: "1", e: "01111111", f: "000…" },
    blurbEn:
      "Among negatives, larger magnitude is more negative → smaller in IEEE order on Living Device. Don't sort floats as raw ints.",
    blurbPt:
      "Entre negativos, maior magnitude é mais negativo → menor na ordem IEEE no Dispositivo Vivo. Não ordene floats como ints crus.",
  },
  {
    id: "plus_minus_zero",
    labelEn: "+0 vs −0",
    labelPt: "+0 vs −0",
    a: "+0.0",
    b: "−0.0",
    intOrder: "<",
    ieeeOrder: "=",
    fieldsA: { s: "0", e: "00000000", f: "000…" },
    fieldsB: { s: "1", e: "00000000", f: "000…" },
    blurbEn:
      "IEEE: +0 and −0 compare equal (==) on Living Device, but bit patterns differ (sign). totalOrder can still distinguish.",
    blurbPt:
      "IEEE: +0 e −0 comparam iguais (==) no Dispositivo Vivo, mas os padrões de bits diferem (sinal). totalOrder ainda pode distinguir.",
  },
  {
    id: "nan",
    labelEn: "NaN vs 1",
    labelPt: "NaN vs 1",
    a: "NaN",
    b: "1.0",
    intOrder: ">",
    ieeeOrder: "unordered",
    fieldsA: { s: "0", e: "11111111", f: "nonzero" },
    fieldsB: { s: "0", e: "01111111", f: "000…" },
    blurbEn:
      "NaN: exp all-1s, frac≠0. Comparisons are unordered on Living Device — (NaN < x) is false and (NaN == x) is false.",
    blurbPt:
      "NaN: exp tudo-1s, frac≠0. Comparações são unordered no Dispositivo Vivo — (NaN < x) é falso e (NaN == x) é falso.",
  },
  {
    id: "inf",
    labelEn: "+∞ vs 1e38",
    labelPt: "+∞ vs 1e38",
    a: "+∞",
    b: "1e38",
    intOrder: ">",
    ieeeOrder: ">",
    fieldsA: { s: "0", e: "11111111", f: "000…" },
    fieldsB: { s: "0", e: "high", f: "…" },
    blurbEn:
      "Inf: exp all-1s, frac=0. +∞ is greater than all finites on Living Device; −∞ less. Still not a raw int sort.",
    blurbPt:
      "Inf: exp tudo-1s, frac=0. +∞ é maior que todos os finitos no Dispositivo Vivo; −∞ menor. Ainda não é sort de int cru.",
  },
];

export const FP_CASES: FpCase[] = FP_BASE.map((c) => ({
  id: c.id,
  label: c.labelEn,
  a: c.a,
  b: c.b,
  intOrder: c.intOrder,
  ieeeOrder: c.ieeeOrder,
  fieldsA: c.fieldsA,
  fieldsB: c.fieldsB,
  blurb: c.blurbEn,
}));

export type FpSnap = {
  caseId: FpCaseId;
  c: FpCase;
  blurb: string;
  title: string;
  pitfall: string;
};

export function buildFpSnap(
  caseId: FpCaseId,
  locale: LocaleId = "en",
): FpSnap {
  const pt = locale === "pt-BR";
  const base = FP_BASE.find((x) => x.id === caseId) ?? FP_BASE[0]!;
  const c: FpCase = {
    id: base.id,
    label: pt ? base.labelPt : base.labelEn,
    a: base.a,
    b: base.b,
    intOrder: base.intOrder,
    ieeeOrder: base.ieeeOrder,
    fieldsA: base.fieldsA,
    fieldsB: base.fieldsB,
    blurb: pt ? base.blurbPt : base.blurbEn,
  };
  const pitfall =
    c.ieeeOrder !== c.intOrder
      ? pt
        ? `Armadilha: ordem bit/int ${c.intOrder} ≠ IEEE ${c.ieeeOrder}.`
        : `Pitfall: bit/int order ${c.intOrder} ≠ IEEE ${c.ieeeOrder}.`
      : pt
        ? "Aqui o rank de bits acidentalmente concorda com IEEE no Dispositivo Vivo — não generalize."
        : "Here bit-pattern rank accidentally agrees with IEEE on Living Device — don't generalize.";
  return {
    caseId: c.id,
    c,
    blurb: c.blurb,
    title: pt ? "Compare IEEE · campos" : "IEEE compare · fields",
    pitfall,
  };
}

export function nextFpCase(id: FpCaseId): FpCaseId {
  const i = FP_BASE.findIndex((c) => c.id === id);
  return FP_BASE[(i + 1) % FP_BASE.length]!.id;
}

export function isFpCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (missionId === "sf.fp-order" || missionId === "sf.alu-w4" || missionId === "sf.cmp-eq") {
    return true;
  }
  return /fp|float|ieee|nan/i.test(missionId);
}
