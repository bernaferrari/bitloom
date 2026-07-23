/**
 * Ring counter + serial shift coach — one-hot rotate vs UART sample chain (MIT seq).
 */

import type { LocaleId } from "./i18n";

export type RingMode = "ring" | "shift";

export type RingSnap = {
  mode: RingMode;
  q: (0 | 1)[];
  si: 0 | 1;
  popcount: number;
  oneHot: boolean;
  blurb: string;
  title: string;
  bitsLine: string;
};

export function popcount(bits: (0 | 1)[]): number {
  return bits.reduce<number>((a, b) => a + b, 0);
}

export function rotateRing(q: (0 | 1)[]): (0 | 1)[] {
  // Q0→Q1→Q2→Q0  (token walks forward)
  if (q.length < 2) return q.slice() as (0 | 1)[];
  const next = q.slice() as (0 | 1)[];
  const last = next[next.length - 1]!;
  for (let i = next.length - 1; i > 0; i--) next[i] = next[i - 1]!;
  next[0] = last;
  return next;
}

/** UART-style: Q0←SI, Q1←Q0, Q2←Q1 */
export function shiftIn(q: (0 | 1)[], si: 0 | 1): (0 | 1)[] {
  const next = q.slice() as (0 | 1)[];
  for (let i = next.length - 1; i > 0; i--) next[i] = next[i - 1]!;
  next[0] = si;
  return next;
}

export function seedRing(width = 3): (0 | 1)[] {
  const q = Array.from({ length: width }, () => 0 as 0 | 1);
  q[0] = 1;
  return q;
}

export function buildRingSnap(opts: {
  mode: RingMode;
  q: (0 | 1)[];
  si?: 0 | 1;
  locale?: LocaleId;
}): RingSnap {
  const pt = opts.locale === "pt-BR";
  const q = opts.q.slice() as (0 | 1)[];
  const si = (opts.si ?? 0) as 0 | 1;
  const pc = popcount(q);
  const oneHot = pc === 1;
  const bitsLine = q.map((b, i) => `Q${i}=${b}`).join(" ");
  let blurb =
    opts.mode === "ring"
      ? pt
        ? "Anel: um token circula a cada borda no Dispositivo Vivo — semeie 100 e ande."
        : "Ring: one token circulates each Living Device posedge — seed 100 then walk."
      : pt
        ? "Shift: cada borda no Dispositivo Vivo puxa SI em Q0 e anda bits (amostra UART)."
        : "Shift: each Living Device edge pulls SI into Q0 and walks bits deeper (UART sample).";
  if (opts.mode === "ring") {
    if (!oneHot) {
      blurb =
        pc === 0
          ? pt
            ? "Zero-hot no Dispositivo Vivo — anel morreu. Resemeie 100."
            : "Zero-hot on Living Device — ring died. Reseed 100."
          : pt
            ? "Multi-hot no Dispositivo Vivo — anel corrompido; mutex quebrado. Resemeie."
            : "Multi-hot on Living Device — corrupted ring; mutex broken. Reseed.";
    } else {
      const hot = q.findIndex((b) => b === 1);
      blurb = pt
        ? `Token em Q${hot} no Dispositivo Vivo. Próxima borda rotaciona one-hot Q0→Q1→Q2→Q0.`
        : `Token on Q${hot} on Living Device. Next edge rotates one-hot Q0→Q1→Q2→Q0.`;
    }
  } else {
    blurb = pt
      ? `SI=${si} · cadeia ${q.join("")} no Dispositivo Vivo. Borda: Q0←SI, Qi←Q{i-1}.`
      : `SI=${si} · chain ${q.join("")} on Living Device. Edge: Q0←SI, Qi←Q{i-1}.`;
  }
  return {
    mode: opts.mode,
    q,
    si,
    popcount: pc,
    oneHot,
    blurb,
    title: pt
      ? opts.mode === "ring"
        ? "Contador em anel · 3 · token"
        : "Shift serial · 3"
      : opts.mode === "ring"
        ? "Ring counter · 3 · token"
        : "Serial shift · 3 · SI",
    bitsLine,
  };
}

export function isRingCoachMission(
  missionId: string | null | undefined,
): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.ring3" ||
    missionId === "sf.uart-shift" ||
    missionId === "sf.shift-reg" ||
    missionId === "sf.shift2"
  ) {
    return true;
  }
  return /ring|uart|shift/i.test(missionId);
}

export function ringModeForMission(
  missionId: string | null | undefined,
): RingMode {
  if (!missionId) return "ring";
  if (/uart|shift/i.test(missionId) && !/ring/i.test(missionId)) return "shift";
  return "ring";
}
