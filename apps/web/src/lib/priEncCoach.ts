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
    ? "A tem prioridade sobre B. V diz se há pedido; Y é o índice do vencedor."
    : "A has priority over B. V says any request; Y is the winner index.";
  if (!v)
    blurb = pt
      ? "Sem pedido (A=B=0) — V=0, código inválido/don't-care."
      : "No request (A=B=0) — V=0, code invalid/don't-care.";
  else if (inputs.a)
    blurb = pt
      ? "A vence mesmo se B também for 1 — Y=10. Fatia clássica de árbitro."
      : "A wins even if B is also 1 — Y=10. Classic arbiter slice.";
  else
    blurb = pt
      ? "Só B — Y=01. Prioridade menor atendida quando A idle."
      : "Only B — Y=01. Lower priority served when A idle.";

  return {
    inputs,
    y1,
    y0,
    v,
    code,
    blurb,
    title: pt ? "Encode de prioridade · A>B" : "Priority encode · A>B",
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
