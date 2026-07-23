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
    formula: pt
      ? "Y = S ? B : A  ·  S é controle, não dado"
      : "Y = S ? B : A  ·  S is control, not data",
    blurb: s
      ? pt
        ? `S=1 → Y segue B=${b} no Dispositivo Vivo (A=${a} fora do caminho). Select direciona o caminho — não é dado.`
        : `S=1 → Y follows B=${b} on Living Device (A=${a} off-path). Select steers the path address — not a third data bit.`
      : pt
        ? `S=0 → Y segue A=${a} no Dispositivo Vivo (B=${b} espera). Mude o select S e veja a lâmpada Y trocar o dono do caminho.`
        : `S=0 → Y follows A=${a} on Living Device (B=${b} waits). Flip select S and watch lamp Y change which input owns the path.`,
    title: pt ? "Mux 2:1 · select controla" : "2:1 Mux · select steers",
  };
}

export function isMuxCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (missionId === "sf.mux21" || missionId === "sf.branch-pc") return true;
  return /mux|select|branch-pc/i.test(missionId);
}
