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
      ? `Q ← (Q+1) mod ${m + 1}  ·  borda no Dispositivo Vivo`
      : `Q ← (Q+1) mod ${m + 1}  ·  Living Device edge`,
    blurb:
      next === 0
        ? pt
          ? `Wrap: ${toBits(q, width)} → ${toBits(0, width)} no Dispositivo Vivo. Tempo binário é modular (mod ${m + 1}) — Edge step amostra o rollover.`
          : `Wrap: ${toBits(q, width)} → ${toBits(0, width)} on Living Device. Binary time is modular (mod ${m + 1}) — Edge step samples the rollover.`
        : pt
          ? `Próxima borda: ${toBits(q, width)} → ${toBits(next, width)} no Dispositivo Vivo. Vários bits podem virar juntos (≠ Gray de um bit).`
          : `Next posedge: ${toBits(q, width)} → ${toBits(next, width)} on Living Device. Several bits may flip together (≠ one-bit Gray).`,
    title: pt
      ? width === 4
        ? "Contador up 4-bit · borda"
        : "Contador up 2-bit · borda"
      : width === 4
        ? "4-bit up-counter · edge"
        : "2-bit up-counter · edge",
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
