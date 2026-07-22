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
    ? "Detecção Mealy de subida: pulso só no 0→1 de A. A alto em nível não deve manter Y=1."
    : "Mealy rise detect: pulse only on 0→1 of A. Level-high A alone must not keep Y=1.";
  if (y)
    blurb = pt
      ? "Subida capturada — A é 1 enquanto Q ainda lembra 0. No próximo clock Q←A mata o pulso."
      : "Rise caught — A is 1 while Q still remembers 0. Next clock Q←A kills the pulse.";
  else if (opts.a && opts.q)
    blurb = pt
      ? "A ficou alto — Q já é 1, então Y=0 (não é borda nova)."
      : "A stayed high — Q already 1, so Y=0 (not a new edge).";
  else if (!opts.a && opts.q)
    blurb = pt
      ? "A desceu — sem subida. Q limpa na próxima borda."
      : "A fell — no rise. Q will clear on the next edge.";
  else
    blurb = pt
      ? "Ambos baixos — quieto. Suba A para armar um pulso de subida."
      : "Both low — quiet. Raise A to arm a rise pulse.";
  return {
    a: opts.a,
    q: opts.q,
    y,
    formula: "Y = A ∧ ¬Q   (Q ← A on posedge)",
    blurb,
    title: pt ? "Pulso de borda de subida" : "Rising-edge pulse",
    lastOp: opts.lastOp ?? "idle",
  };
}

export function isEdgeCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (missionId === "sf.edge-rise") return true;
  return /edge-rise|rise.?detect|mealy.?rise/i.test(missionId);
}
