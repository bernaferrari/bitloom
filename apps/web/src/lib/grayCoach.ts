/**
 * Gray-code coach — one-bit transitions for counters / async interfaces (MIT seq spine).
 */

import type { LocaleId } from "./i18n";

export type GraySnap = {
  width: number;
  index: number;
  binary: number;
  gray: number;
  binBits: string;
  grayBits: string;
  prevGrayBits: string;
  flipped: number[];
  singleBit: boolean;
  blurb: string;
  title: string;
  sequence: { i: number; gray: number; bits: string }[];
};

export function binToGray(n: number): number {
  return (n ^ (n >>> 1)) >>> 0;
}

export function grayToBin(g: number): number {
  let n = g >>> 0;
  let mask = n >> 1;
  while (mask) {
    n ^= mask;
    mask >>= 1;
  }
  return n >>> 0;
}

export function toBits(n: number, width: number): string {
  const w = Math.max(1, Math.min(8, width | 0));
  const mask = (1 << w) - 1;
  return (n & mask).toString(2).padStart(w, "0");
}

export function bitFlips(a: string, b: string): number[] {
  const w = Math.max(a.length, b.length);
  const aa = a.padStart(w, "0");
  const bb = b.padStart(w, "0");
  const out: number[] = [];
  for (let i = 0; i < w; i++) {
    if (aa[i] !== bb[i]) out.push(i);
  }
  return out;
}

export function graySequence(width: number): { i: number; gray: number; bits: string }[] {
  const w = Math.max(1, Math.min(4, width | 0));
  const n = 1 << w;
  const seq: { i: number; gray: number; bits: string }[] = [];
  for (let i = 0; i < n; i++) {
    const g = binToGray(i);
    seq.push({ i, gray: g, bits: toBits(g, w) });
  }
  return seq;
}

export function buildGraySnap(opts: {
  width: number;
  index: number;
  locale?: LocaleId;
}): GraySnap {
  const pt = opts.locale === "pt-BR";
  const width = Math.max(2, Math.min(4, opts.width | 0));
  const mod = 1 << width;
  const index = ((opts.index % mod) + mod) % mod;
  const binary = index;
  const gray = binToGray(binary);
  const prevIndex = (index - 1 + mod) % mod;
  const prevGray = binToGray(prevIndex);
  const binBits = toBits(binary, width);
  const grayBits = toBits(gray, width);
  const prevGrayBits = toBits(prevGray, width);
  const flipped = bitFlips(prevGrayBits, grayBits);
  const singleBit = index === 0 ? true : flipped.length === 1;

  let blurb = pt
    ? "Código Gray muda um bit por passo — mais seguro para handoff async e encoding rotativo."
    : "Gray code changes one bit per step — safer for async handoff and rotary encoding.";
  if (index > 0 && singleBit) {
    blurb = pt
      ? `Passo ${index}: só o bit ${flipped[0]} virou (${prevGrayBits} → ${grayBits}).`
      : `Step ${index}: only bit ${flipped[0]} flipped (${prevGrayBits} → ${grayBits}).`;
  } else if (index === 0) {
    blurb = pt
      ? `Início ${grayBits}. Ande no círculo — cada aresta é um flip.`
      : `Start ${grayBits}. Walk the circle — each edge is one flip.`;
  } else {
    blurb = pt
      ? `Salto multi-bit ilegal (${flipped.length} bits) — não é Gray adjacente.`
      : `Illegal multi-bit jump (${flipped.length} bits) — not adjacent Gray.`;
  }

  return {
    width,
    index,
    binary,
    gray,
    binBits,
    grayBits,
    prevGrayBits,
    flipped,
    singleBit,
    blurb,
    title: pt ? `Caminhada Gray ${width}-bit` : `${width}-bit Gray walk`,
    sequence: graySequence(width),
  };
}

export function isGrayCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  // binary counters have their own coach; Gray stays one-bit-flip pedagogy
  if (/counter2|counter4/i.test(missionId) && !/gray/i.test(missionId)) return false;
  if (missionId === "sf.gray2") return true;
  return /gray/i.test(missionId);
}
