/**
 * 2:1 mux coach — select is control, not data (MIT combinational spine).
 */

import type { LocaleId } from "./i18n";

export type MuxSnap = {
  a: 0 | 1;
  b: 0 | 1;
  s: 0 | 1;
  y: 0 | 1;
  formula: string;
  blurb: string;
  title: string;
};

export function muxY(a: 0 | 1, b: 0 | 1, s: 0 | 1): 0 | 1 {
  return (s ? b : a) as 0 | 1;
}

export function buildMuxSnap(
  a: 0 | 1,
  b: 0 | 1,
  s: 0 | 1,
  locale: LocaleId = "en",
): MuxSnap {
  const pt = locale === "pt-BR";
  const y = muxY(a, b, s);
  return {
    a,
    b,
    s,
    y,
    formula: s
      ? pt
        ? "Y = B (S=1)"
        : "Y = B (S=1)"
      : pt
        ? "Y = A (S=0)"
        : "Y = A (S=0)",
    blurb: s
      ? pt
        ? "Select direciona o caminho B — A é ignorado neste ciclo."
        : "Select steers the B path — A is ignored this cycle."
      : pt
        ? "Select direciona o caminho A — B espera fora do caminho."
        : "Select steers the A path — B waits off-path.",
    title: pt ? "Mux 2:1" : "2:1 Mux",
  };
}

export function isMuxCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (missionId === "sf.mux21" || missionId === "sf.branch-pc") return true;
  return /mux|select|branch-pc/i.test(missionId);
}
