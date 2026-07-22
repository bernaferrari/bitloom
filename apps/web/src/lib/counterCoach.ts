/**
 * Binary up-counter coach — Q walks 0..2^n-1 on posedge (MIT seq time spine).
 */

import type { LocaleId } from "./i18n";

export type CounterSnap = {
  width: 2 | 4;
  q: number;
  bits: string;
  next: number;
  nextBits: string;
  formula: string;
  blurb: string;
  title: string;
};

export function maskFor(width: 2 | 4): number {
  return (1 << width) - 1;
}

export function toBits(n: number, width: 2 | 4): string {
  return (n & maskFor(width)).toString(2).padStart(width, "0");
}

export function buildCounterSnap(opts: {
  width: 2 | 4;
  q: number;
  locale?: LocaleId;
}): CounterSnap {
  const pt = opts.locale === "pt-BR";
  const width = opts.width;
  const m = maskFor(width);
  const q = opts.q & m;
  const next = (q + 1) & m;
  return {
    width,
    q,
    bits: toBits(q, width),
    next,
    nextBits: toBits(next, width),
    formula: pt
      ? `Q ← (Q+1) mod ${m + 1}`
      : `Q ← (Q+1) mod ${m + 1}`,
    blurb:
      next === 0
        ? pt
          ? `Wrap: ${toBits(q, width)} → ${toBits(0, width)}. Tempo binário é modular.`
          : `Wrap: ${toBits(q, width)} → ${toBits(0, width)}. Binary time is modular.`
        : pt
          ? `Próxima borda de subida: ${toBits(q, width)} → ${toBits(next, width)}. Vários bits podem virar (diferente de Gray).`
          : `Next posedge: ${toBits(q, width)} → ${toBits(next, width)}. Several bits may flip (unlike Gray).`,
    title: pt
      ? width === 4
        ? "Contador up 4-bit"
        : "Contador up 2-bit"
      : width === 4
        ? "4-bit up-counter"
        : "2-bit up-counter",
  };
}

export function counterWidthForMission(
  missionId: string | null | undefined,
): 2 | 4 {
  if (missionId && /counter4|4-bit.*count/i.test(missionId)) return 4;
  return 2;
}

export function isCounterCoachMission(
  missionId: string | null | undefined,
): boolean {
  if (!missionId) return false;
  if (missionId === "sf.counter2" || missionId === "sf.counter4") return true;
  // pure binary counters — not gray
  if (/gray/i.test(missionId || "")) return false;
  return /counter\d|up-count/i.test(missionId || "");
}
