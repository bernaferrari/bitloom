/**
 * Bits / number-system coach — unsigned, two's complement, hex, overflow.
 * MIT opener for width labs before ALU/add missions.
 */

import type { LocaleId } from "./i18n";

export type BitsSnap = {
  width: number;
  bits: number[]; // MSB..LSB as 0|1
  unsigned: number;
  signed: number;
  hex: string;
  bin: string;
  blurb: string;
  overflowNote: string;
  title: string;
};

export function clampWidth(w: number): number {
  if (!Number.isFinite(w)) return 4;
  return Math.min(16, Math.max(2, Math.floor(w)));
}

export function valueToBits(value: number, width: number): number[] {
  const w = clampWidth(width);
  const mask = w >= 31 ? 0x7fffffff : (1 << w) - 1;
  let v = Math.trunc(value) & mask;
  if (v < 0) v = (v + (1 << w)) & mask;
  const bits: number[] = [];
  for (let i = w - 1; i >= 0; i--) {
    bits.push((v >> i) & 1);
  }
  return bits;
}

export function bitsToUnsigned(bits: number[]): number {
  return bits.reduce((acc, b) => (acc << 1) | (b ? 1 : 0), 0) >>> 0;
}

export function bitsToSigned(bits: number[]): number {
  const w = bits.length;
  if (!w) return 0;
  const u = bitsToUnsigned(bits);
  const sign = bits[0] === 1;
  if (!sign) return u;
  // two's complement negative
  return u - (1 << w);
}

export function toHex(unsigned: number, width: number): string {
  const nibbles = Math.max(1, Math.ceil(clampWidth(width) / 4));
  const mask = width >= 31 ? 0x7fffffff : (1 << width) - 1;
  const v = unsigned & mask;
  return "0x" + v.toString(16).toUpperCase().padStart(nibbles, "0");
}

export function toggleBit(bits: number[], indexFromMsb: number): number[] {
  const next = bits.slice();
  if (indexFromMsb < 0 || indexFromMsb >= next.length) return next;
  next[indexFromMsb] = next[indexFromMsb] ? 0 : 1;
  return next;
}

export function buildBitsSnap(
  bits: number[],
  locale: LocaleId = "en",
): BitsSnap {
  const pt = locale === "pt-BR";
  const width = bits.length || 4;
  const unsigned = bitsToUnsigned(bits);
  const signed = bitsToSigned(bits);
  const hex = toHex(unsigned, width);
  const bin = bits.join("");
  const minS = -(1 << (width - 1));
  const maxS = (1 << (width - 1)) - 1;
  const maxU = (1 << width) - 1;
  let overflowNote = pt
    ? `Sem sinal 0…${maxU} · com sinal ${minS}…${maxS} · bits no Dispositivo Vivo.`
    : `Unsigned 0…${maxU} · signed ${minS}…${maxS} · bits on Living Device.`;
  // pedagogical: if all ones signed -1, etc.
  if (bits.every((b) => b === 1)) {
    overflowNote += pt
      ? " Todos-1 é −1 em complemento de dois no Dispositivo Vivo, não o 'negativo maior'."
      : " All-1s is −1 in two's complement on Living Device, not 'biggest negative'.";
  } else if (bits[0] === 1 && bits.slice(1).every((b) => b === 0)) {
    overflowNote += pt
      ? " Só MSB é o valor mais negativo (faixa assimétrica) no Dispositivo Vivo."
      : " MSB-only is the most-negative value (asymmetric range) on Living Device.";
  } else if (unsigned === maxU) {
    overflowNote += pt
      ? " Máx sem sinal — próximo +1 envolve para 0 no Dispositivo Vivo."
      : " Unsigned max — next +1 wraps to 0 on Living Device.";
  }

  const blurb =
    signed < 0
      ? pt
        ? `MSB=1 → negativo em complemento de dois no Dispositivo Vivo · sinal ${signed}, sem sinal ${unsigned}.`
        : `MSB=1 → negative two's on Living Device · signed ${signed}, unsigned ${unsigned}.`
      : pt
        ? `MSB=0 → não negativo no Dispositivo Vivo · valor ${signed} (sem sinal ${unsigned}).`
        : `MSB=0 → non-negative on Living Device · value ${signed} (unsigned ${unsigned}).`;

  return {
    width,
    bits,
    unsigned,
    signed,
    hex,
    bin,
    blurb,
    overflowNote,
    title: pt ? `Lab de número ${width}-bit` : `${width}-bit number lab`,
  };
}

/** Demo: add 1 to current pattern; report wrap. */
export function addOneWithWrap(
  bits: number[],
  locale: LocaleId = "en",
): {
  bits: number[];
  wrapped: boolean;
  note: string;
} {
  const pt = locale === "pt-BR";
  const w = bits.length;
  const u = bitsToUnsigned(bits);
  const maxU = (1 << w) - 1;
  const next = (u + 1) & maxU;
  const wrapped = u === maxU;
  return {
    bits: valueToBits(next, w),
    wrapped,
    note: wrapped
      ? pt
        ? `+1 envolveu sem sinal ${u} → 0 (mod ${maxU + 1}).`
        : `+1 wrapped unsigned ${u} → 0 (mod ${maxU + 1}).`
      : pt
        ? `+1 → ${next} (sem sinal). Com sinal agora ${bitsToSigned(valueToBits(next, w))}.`
        : `+1 → ${next} (unsigned). Signed now ${bitsToSigned(valueToBits(next, w))}.`,
  };
}

export function isBitsCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (missionId === "sf.or-static") return true;
  if (
    missionId === "sf.add-w4" ||
    missionId === "sf.alu-w4" ||
    missionId === "sf.alu-w8" ||
    missionId === "sf.reg-w4" ||
    missionId === "sf.alu-bit" ||
    missionId === "sf.gray2" ||
    missionId === "sf.add2"
  ) {
    return true;
  }
  return /w4|w8|width|gray|alu-bit|twos|sign/i.test(missionId);
}

export function defaultWidthForMission(missionId: string | null | undefined): number {
  if (!missionId) return 4;
  if (missionId.includes("w8") || missionId === "sf.alu-w8") return 8;
  if (missionId === "sf.gray2" || missionId === "sf.alu-bit") return 2;
  return 4;
}
