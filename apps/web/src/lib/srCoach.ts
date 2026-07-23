/**
 * SR-NOR latch + JK next-state coach — async memory & edge FF (MIT seq spine).
 */

import type { LocaleId } from "./i18n";

export type SrInputs = { s: 0 | 1; r: 0 | 1 };
export type SrLevel = 0 | 1 | "X";

export type SrSnap = {
  s: 0 | 1;
  r: 0 | 1;
  q: SrLevel;
  qb: SrLevel;
  mode: "hold" | "set" | "reset" | "illegal";
  blurb: string;
  title: string;
  norLine: string;
};

export type JkSnap = {
  j: 0 | 1;
  k: 0 | 1;
  q: 0 | 1;
  qNext: 0 | 1;
  action: "hold" | "reset" | "set" | "toggle";
  d: 0 | 1;
  blurb: string;
  title: string;
};

/** Apply SR to current Q (level-sensitive NOR SR pedagogy). */
export function stepSr(opts: {
  s: 0 | 1;
  r: 0 | 1;
  q: SrLevel;
}): { q: SrLevel; qb: SrLevel; mode: SrSnap["mode"] } {
  const { s, r, q } = opts;
  if (s === 1 && r === 1) {
    return { q: "X", qb: "X", mode: "illegal" };
  }
  if (s === 1) return { q: 1, qb: 0, mode: "set" };
  if (r === 1) return { q: 0, qb: 1, mode: "reset" };
  // hold
  if (q === "X") return { q: 0, qb: 1, mode: "hold" }; // recover teach default
  return { q, qb: (q ? 0 : 1) as 0 | 1, mode: "hold" };
}

export function buildSrSnap(opts: {
  s: 0 | 1;
  r: 0 | 1;
  q: SrLevel;
  locale?: LocaleId;
}): SrSnap {
  const pt = opts.locale === "pt-BR";
  const st = stepSr(opts);
  let blurb = pt
    ? "NORs cruzados: S força Q=1, R força Q=0, 00 segura — nunca dirija 11. Leia Q no Dispositivo Vivo."
    : "Cross-coupled NORs: S forces Q=1, R forces Q=0, 00 holds — never drive 11. Read Q on Living Device.";
  if (st.mode === "set")
    blurb = pt
      ? "S=1 R=0 → set. Q=1 no Dispositivo Vivo (async, sem clock) — memória nível-sensível."
      : "S=1 R=0 → set. Q=1 on Living Device (async, no clock) — level-sensitive memory.";
  else if (st.mode === "reset")
    blurb = pt
      ? "S=0 R=1 → reset. Q=0 no Dispositivo Vivo — R vence o caminho de hold."
      : "S=0 R=1 → reset. Q=0 on Living Device — R wins the hold path.";
  else if (st.mode === "illegal")
    blurb = pt
      ? "S=R=1 ilegal no NOR SR — Q e Q̄ caem (X no Dispositivo Vivo). Soltar juntos vira corrida → metaestabilidade."
      : "S=R=1 illegal for NOR SR — Q and Q̄ both fall (X on Living Device). Release together → race/metastability.";
  else
    blurb = pt
      ? "S=R=0 hold — Q no Dispositivo Vivo guarda o bit sem borda de clock."
      : "S=R=0 hold — Living Device Q keeps the bit with no clock edge.";

  return {
    s: opts.s,
    r: opts.r,
    q: st.q,
    qb: st.qb,
    mode: st.mode,
    blurb,
    title: pt ? "Latch SR NOR · async" : "NOR SR latch · async",
    norLine: pt
      ? "Q=¬(R∨Q̄) · Q̄=¬(S∨Q)  · evite S=R=1 no Dispositivo Vivo"
      : "Q=¬(R∨Q̄) · Q̄=¬(S∨Q)  · avoid S=R=1 on Living Device",
  };
}

export function jkNext(j: 0 | 1, k: 0 | 1, q: 0 | 1): {
  qNext: 0 | 1;
  action: JkSnap["action"];
  d: 0 | 1;
} {
  // D=(J∧¬Q)∨(¬K∧Q)
  const d = (((j & (q ? 0 : 1)) | ((k ? 0 : 1) & q)) ? 1 : 0) as 0 | 1;
  if (j === 0 && k === 0) return { qNext: q, action: "hold", d };
  if (j === 0 && k === 1) return { qNext: 0, action: "reset", d };
  if (j === 1 && k === 0) return { qNext: 1, action: "set", d };
  return { qNext: (q ? 0 : 1) as 0 | 1, action: "toggle", d };
}

export function buildJkSnap(opts: {
  j: 0 | 1;
  k: 0 | 1;
  q: 0 | 1;
  locale?: LocaleId;
}): JkSnap {
  const pt = opts.locale === "pt-BR";
  const { qNext, action, d } = jkNext(opts.j, opts.k, opts.q);
  let blurb = pt
    ? "JK na borda via D=(J∧¬Q)∨(¬K∧Q) — hold/set/reset/toggle. Edge step no Dispositivo Vivo amostra o próximo Q."
    : "JK on posedge via D=(J∧¬Q)∨(¬K∧Q) — hold/set/reset/toggle. Edge step on Living Device samples next Q.";
  if (action === "toggle")
    blurb = pt
      ? `J=K=1 → toggle. Após borda, Q no Dispositivo Vivo vira ${qNext} (¬Q atual).`
      : `J=K=1 → toggle. After the edge, Living Device Q becomes ${qNext} (¬ current Q).`;
  else if (action === "set")
    blurb = pt
      ? "J=1 K=0 → set na borda — Q sobe para 1 no Dispositivo Vivo."
      : "J=1 K=0 → set on edge — Q rises to 1 on Living Device.";
  else if (action === "reset")
    blurb = pt
      ? "J=0 K=1 → reset na borda — Q cai para 0 no Dispositivo Vivo."
      : "J=0 K=1 → reset on edge — Q falls to 0 on Living Device.";
  else
    blurb = pt
      ? "J=K=0 → hold através da borda — Q no Dispositivo Vivo não muda."
      : "J=K=0 → hold through the edge — Living Device Q stays put.";
  return {
    j: opts.j,
    k: opts.k,
    q: opts.q,
    qNext,
    action,
    d,
    blurb,
    title: pt ? "Próximo estado JK · borda" : "JK next-state · edge",
  };
}

export function isSrCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.sr-nor" ||
    missionId === "sf.jk-ff" ||
    missionId === "sf.reg-hold" ||
    missionId === "sf.fsm-toggle"
  ) {
    return true;
  }
  return /sr-?nor|jk-?ff|latch/i.test(missionId);
}
