/**
 * 4-bit ripple-carry add coach — carry walks bit0→bit3 (MIT width spine).
 * Pedagogical nibble model (not a full CLA replacement).
 */

import type { LocaleId } from "./i18n";

export type RippleSnap = {
  a: number; // 0..15
  b: number;
  sum: number;
  cout: number;
  carries: number[]; // c0..c4 length 5, c0=0
  bitSums: number[]; // 4
  formula: string;
  blurb: string;
  title: string;
  depth: number;
};

function nibble(n: number): number[] {
  const v = Math.max(0, Math.min(15, n | 0));
  return [v & 1, (v >> 1) & 1, (v >> 2) & 1, (v >> 3) & 1];
}

export function rippleAdd4(a: number, b: number): {
  sum: number;
  cout: number;
  carries: number[];
  bitSums: number[];
} {
  const A = nibble(a);
  const B = nibble(b);
  const carries = [0];
  const bitSums: number[] = [];
  let c = 0;
  for (let i = 0; i < 4; i++) {
    const t = A[i]! + B[i]! + c;
    bitSums.push(t & 1);
    c = t >> 1;
    carries.push(c);
  }
  let sum = 0;
  for (let i = 0; i < 4; i++) sum |= bitSums[i]! << i;
  return { sum, cout: c, carries, bitSums };
}

export function buildRippleSnap(
  a: number,
  b: number,
  locale: LocaleId = "en",
): RippleSnap {
  const pt = locale === "pt-BR";
  const r = rippleAdd4(a, b);
  const depth = 4; // serial carry hops
  return {
    a: a & 15,
    b: b & 15,
    sum: r.sum,
    cout: r.cout,
    carries: r.carries,
    bitSums: r.bitSums,
    formula: pt
      ? `S=0x${r.sum.toString(16).toUpperCase()} Cout=${r.cout} · lâmpadas do Dispositivo Vivo`
      : `S=0x${r.sum.toString(16).toUpperCase()} Cout=${r.cout} · Living Device lamps`,
    blurb: r.cout
      ? pt
        ? `Carry percorreu todas as ${depth} fatias e escapou — Cout=1 no Dispositivo Vivo. Profundidade ripple ≈ largura (cada FA espera o anterior).`
        : `Carry walked all ${depth} slices and escaped — Cout=1 on Living Device. Ripple depth ≈ width (each FA waits for the prior carry).`
      : pt
        ? `Carry morreu dentro do nibble — Cout=0 no Dispositivo Vivo. Cadeia mais longa ainda ≤ ${depth} atrasos de FA.`
        : `Carry died inside the nibble — Cout=0 on Living Device. Longest chain still ≤ ${depth} FA delays.`,
    title: pt ? "Soma ripple 4-bit · carry serial" : "4-bit ripple add · serial carry",
    depth,
  };
}

export function isRippleCoachMission(
  missionId: string | null | undefined,
): boolean {
  if (!missionId) return false;
  if (missionId === "sf.add-w4" || missionId === "sf.add2" || missionId === "sf.cla-idea") {
    return true;
  }
  return /add-w4|ripple|add2/i.test(missionId);
}
