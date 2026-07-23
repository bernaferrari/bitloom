/**
 * Rising-edge / Mealy pulse coach — Y = A ∧ ¬Q (MIT seq edge spine).
 * Q is delayed A (posedge sample).
 */

import type { LocaleId } from "./i18n";

export type EdgeSnap = {
  a: 0 | 1;
  q: 0 | 1;
  y: 0 | 1;
  formula: string;
  blurb: string;
  title: string;
  lastOp: string;
};

export function edgeY(a: 0 | 1, q: 0 | 1): 0 | 1 {
  return (a && !q ? 1 : 0) as 0 | 1;
}

export function buildEdgeSnap(opts: {
  a: 0 | 1;
  q: 0 | 1;
  lastOp?: string;
  locale?: LocaleId;
}): EdgeSnap {
  const pt = opts.locale === "pt-BR";
  const y = edgeY(opts.a, opts.q);
  let blurb = pt
    ? "Detecção Mealy de subida: Y pulsa só no 0→1 de A no Dispositivo Vivo. A alto em nível não deve manter Y=1."
    : "Mealy rise detect: Y pulses only on 0→1 of A on Living Device. Level-high A alone must not keep Y=1.";
  if (y)
    blurb = pt
      ? "Subida capturada — A=1 enquanto Q ainda lembra 0; Y acende no Dispositivo Vivo. Próximo clock Q←A mata o pulso."
      : "Rise caught — A=1 while Q still remembers 0; Y lights on Living Device. Next clock Q←A kills the pulse.";
  else if (opts.a && opts.q)
    blurb = pt
      ? "A ficou alto — Q já é 1, Y=0 no Dispositivo Vivo (não é borda nova)."
      : "A stayed high — Q already 1, Y=0 on Living Device (not a new edge).";
  else if (!opts.a && opts.q)
    blurb = pt
      ? "A desceu — sem subida. Y apagado; Q limpa na próxima borda no Dispositivo Vivo."
      : "A fell — no rise. Y dark; Q clears on the next Living Device edge.";
  else
    blurb = pt
      ? "Ambos baixos — quieto no Dispositivo Vivo. Suba A para armar um pulso de subida."
      : "Both low — quiet on Living Device. Raise A to arm a rise pulse.";
  return {
    a: opts.a,
    q: opts.q,
    y,
    formula: pt
      ? "Y = A ∧ ¬Q   (Q ← A na borda) · lâmpada Y"
      : "Y = A ∧ ¬Q   (Q ← A on posedge) · Living Device Y",
    blurb,
    title: pt ? "Pulso de borda de subida · Mealy" : "Rising-edge pulse · Mealy",
    lastOp: opts.lastOp ?? "idle",
  };
}

export function isEdgeCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (missionId === "sf.edge-rise") return true;
  return /edge-rise|rise.?detect|mealy.?rise/i.test(missionId);
}
