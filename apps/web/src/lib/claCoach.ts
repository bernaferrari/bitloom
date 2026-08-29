/**
 * Carry-lookahead coach — generate/propagate vs ripple (MIT arithmetic spine).
 * 4-bit pedagogical model: per-bit g/p and group G/P, carry chain length contrast.
 */

import type { LocaleId } from "./i18n";

export type ClaBit = {
  i: number;
  a: 0 | 1;
  b: 0 | 1;
  g: 0 | 1; // A∧B
  p: 0 | 1; // A⊕B
  cIn: 0 | 1;
  cOut: 0 | 1;
  sum: 0 | 1;
};

export type ClaSnap = {
  width: number;
  bits: ClaBit[];
  c0: 0 | 1;
  /** group generate/propagate (all bits) */
  groupG: 0 | 1;
  groupP: 0 | 1;
  sumValue: number;
  rippleDepth: number;
  claDepth: number;
  blurb: string;
  title: string;
  gpLine: string;
};

export function bitGP(a: 0 | 1, b: 0 | 1): { g: 0 | 1; p: 0 | 1 } {
  return { g: (a & b) as 0 | 1, p: (a ^ b) as 0 | 1 };
}

/** Ripple carry through bits LSB→MSB */
export function buildClaSnap(opts: {
  aBits: number[]; // LSB-first 0/1
  bBits: number[];
  c0?: 0 | 1;
  locale?: LocaleId;
}): ClaSnap {
  const pt = opts.locale === "pt-BR";
  const width = Math.min(4, Math.max(opts.aBits.length, opts.bBits.length, 1));
  const c0 = (opts.c0 ?? 0) as 0 | 1;
  let c = c0;
  const bits: ClaBit[] = [];
  for (let i = 0; i < width; i++) {
    const a = (opts.aBits[i] ? 1 : 0) as 0 | 1;
    const b = (opts.bBits[i] ? 1 : 0) as 0 | 1;
    const { g, p } = bitGP(a, b);
    const sum = (p ^ c) as 0 | 1;
    const cOut = (g | (p & c)) as 0 | 1;
    bits.push({ i, a, b, g, p, cIn: c, cOut, sum });
    c = cOut;
  }
  // group G,P for width (associative lookahead idea)
  let gStar: 0 | 1 = 0;
  let pStar: 0 | 1 = 1;
  for (let i = 0; i < width; i++) {
    const bi = bits[i]!;
    gStar = (bi.g | (bi.p & gStar)) as 0 | 1;
    pStar = (bi.p & pStar) as 0 | 1;
  }
  let sumValue = 0;
  for (let i = 0; i < width; i++) sumValue |= bits[i]!.sum << i;

  const rippleDepth = width; // carry serial hops
  const claDepth = 2; // teach: GP then parallel carries (constant-ish)

  const gpLine = bits.map((b) => `g${b.i}=${b.g}/p${b.i}=${b.p}`).join(" ");

  let blurb = pt
    ? "g=A∧B gera carry; p=A⊕B propaga Cin. CLA calcula carries a partir de GP em paralelo — confira S/Cout no Dispositivo Vivo."
    : "g=A∧B generates carry; p=A⊕B propagates Cin. CLA computes carries from GP in parallel — match S/Cout on Living Device.";
  if (gStar) {
    blurb = pt
      ? `G de grupo=1 — o bloco gera Cout independentemente de C0. Ripple ~${rippleDepth} hops no Dispositivo Vivo; CLA mira profundidade ~${claDepth}.`
      : `Group G=1 — block generates Cout regardless of C0. Ripple ~${rippleDepth} hops on Living Device; CLA target depth ~${claDepth}.`;
  } else if (pStar) {
    blurb = pt
      ? `P de grupo=1 — o bloco propaga C0 até Cout no Dispositivo Vivo. GP pré-computado em árvores paralelas encurta o caminho crítico.`
      : `Group P=1 — block propagates C0 to Cout on Living Device. Precomputed GP in parallel trees shortens the critical path.`;
  } else {
    blurb = pt
      ? `GP misto. Soma=${sumValue} no Dispositivo Vivo. Cout no ripple depende de longas cadeias de p — sinta a latência serial.`
      : `Mixed GP. Sum=${sumValue} on Living Device. Ripple Cout depends on long p-chains — feel the serial latency.`;
  }

  return {
    width,
    bits,
    c0,
    groupG: gStar,
    groupP: pStar,
    sumValue,
    rippleDepth,
    claDepth,
    blurb,
    title: pt
      ? `Ideia GP / CLA ${width}-bit · vs ripple`
      : `${width}-bit GP / CLA idea · vs ripple`,
    gpLine,
  };
}

export function toggleClaBit(bits: number[], index: number): number[] {
  const next = bits.slice();
  if (index < 0 || index >= next.length) return next;
  next[index] = next[index] ? 0 : 1;
  return next;
}

export function isClaCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.cla-idea" ||
    missionId === "sf.full-add" ||
    missionId === "sf.add-w4" ||
    missionId === "sf.alu-w4" ||
    missionId === "sf.add2"
  ) {
    return true;
  }
  return /cla|lookahead|ripple|adder/i.test(missionId);
}
