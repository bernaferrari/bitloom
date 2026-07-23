/**
 * Priority encoder coach — A beats B (MIT combinational encoding spine).
 * Y1=A, Y0=¬A∧B, V=A∨B
 */

import type { LocaleId } from "./i18n";

export type PriInputs = { a: 0 | 1; b: 0 | 1 };

export type PriSnap = {
  inputs: PriInputs;
  y1: 0 | 1;
  y0: 0 | 1;
  v: 0 | 1;
  code: string;
  blurb: string;
  title: string;
  table: { a: 0 | 1; b: 0 | 1; y1: 0 | 1; y0: 0 | 1; v: 0 | 1; active: boolean }[];
};

export function encodePriority(i: PriInputs): { y1: 0 | 1; y0: 0 | 1; v: 0 | 1 } {
  const y1 = i.a;
  const y0 = ((!i.a && i.b) ? 1 : 0) as 0 | 1;
  const v = (i.a || i.b ? 1 : 0) as 0 | 1;
  return { y1, y0, v };
}

export function buildPriSnap(
  inputs: PriInputs,
  locale: LocaleId = "en",
): PriSnap {
  const pt = locale === "pt-BR";
  const { y1, y0, v } = encodePriority(inputs);
  const code = v ? `${y1}${y0}` : "--";
  const table = [];
  for (const a of [0, 1] as const) {
    for (const b of [0, 1] as const) {
      const e = encodePriority({ a, b });
      table.push({
        a,
        b,
        ...e,
        active: a === inputs.a && b === inputs.b,
      });
    }
  }
  let blurb = pt
    ? "A tem prioridade sobre B. V=pedido válido; Y=índice do vencedor nas lâmpadas do Dispositivo Vivo."
    : "A has priority over B. V=valid request; Y=winner index on Living Device lamps.";
  if (!v)
    blurb = pt
      ? "Sem pedido (A=B=0) — V=0 no Dispositivo Vivo; código Y don't-care (não confie em Y1Y0)."
      : "No request (A=B=0) — V=0 on Living Device; Y code is don't-care (do not trust Y1Y0).";
  else if (inputs.a)
    blurb = pt
      ? "A vence mesmo se B=1 — Y=10 no Dispositivo Vivo. Fatia clássica de árbitro (prioridade fixa)."
      : "A wins even if B=1 — Y=10 on Living Device. Classic arbiter slice (fixed priority).";
  else
    blurb = pt
      ? "Só B — Y=01 no Dispositivo Vivo. Prioridade menor só quando A está idle."
      : "Only B — Y=01 on Living Device. Lower priority served only when A is idle.";

  return {
    inputs,
    y1,
    y0,
    v,
    code,
    blurb,
    title: pt ? "Encode de prioridade · A>B · V" : "Priority encode · A>B · V",
    table,
  };
}

export function togglePri(
  inputs: PriInputs,
  key: keyof PriInputs,
): PriInputs {
  return { ...inputs, [key]: inputs[key] ? 0 : 1 };
}

export function isPriEncCoachMission(
  missionId: string | null | undefined,
): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.pri-enc" ||
    missionId === "sf.dec24" ||
    missionId === "sf.mutex-light"
  ) {
    return true;
  }
  return /pri|priority|encoder|arbiter/i.test(missionId);
}
