/**
 * Metastability / two-flop sync coach — MIT async-into-clock domain hygiene.
 * Pedagogical discrete model (not analog MTBF curves).
 */

import type { LocaleId } from "./i18n";

export type MetaPhase =
  | "idle"
  | "async_arrive"
  | "sample_meta"
  | "resolved0"
  | "resolved1"
  | "synced";

export type MetaSnap = {
  phase: MetaPhase;
  asyncIn: boolean;
  ff1: "0" | "1" | "M";
  ff2: "0" | "1" | "M";
  safeOut: "0" | "1" | "M";
  beats: number;
  metaEvents: number;
  blurb: string;
  title: string;
  whyTwo: string;
};

export function buildMetaSnap(opts: {
  phase: MetaPhase;
  asyncIn: boolean;
  ff1: "0" | "1" | "M";
  ff2: "0" | "1" | "M";
  beats: number;
  metaEvents: number;
  locale?: LocaleId;
}): MetaSnap {
  const pt = opts.locale === "pt-BR";
  const safeOut = opts.ff2;
  let blurb = pt
    ? "Entrada async num FF no Dispositivo Vivo pode cair em M (metaestável). O segundo FF compra tempo de resolução."
    : "Async input into one FF on Living Device can land in M (metastable). A second FF buys resolve time.";
  if (opts.phase === "async_arrive") {
    blurb = pt
      ? "Borda async/botão no Dispositivo Vivo — não alinhada ao clk. A próxima amostra pode pegar nível limpo ou M."
      : "Button/async edge on Living Device — not aligned to clk. Next sample may catch a clean level or M.";
  } else if (opts.phase === "sample_meta") {
    blurb = pt
      ? "FF1 no Dispositivo Vivo amostrado na transição → M. Não espalhe isso em combo/controle ainda."
      : "FF1 on Living Device sampled during transition → M. Do not fan this into combo/control yet.";
  } else if (opts.phase === "resolved0" || opts.phase === "resolved1") {
    blurb = pt
      ? `FF1 no Dispositivo Vivo resolveu para ${opts.ff1}. FF2 ainda guarda o anterior — mais uma borda para sincronizar.`
      : `FF1 on Living Device resolved to ${opts.ff1}. FF2 still holds prior — one more edge to sync.`;
  } else if (opts.phase === "synced") {
    blurb = pt
      ? "Cadeia de dois FF no Dispositivo Vivo: FF2 entrega um bit estável no domínio do clock. MTBF sobe com tempo de resolução."
      : "Two-flop chain on Living Device: FF2 outputs a stable domain-crossing bit. MTBF rises with resolve time.";
  }

  return {
    phase: opts.phase,
    asyncIn: opts.asyncIn,
    ff1: opts.ff1,
    ff2: opts.ff2,
    safeOut,
    beats: opts.beats,
    metaEvents: opts.metaEvents,
    blurb,
    title: pt ? "Sync de dois FF · Dispositivo Vivo" : "Two-flop sync · Living Device",
    whyTwo: pt
      ? "Um FF no Dispositivo Vivo: risco de M na lógica. Dois FF: o primeiro pode ir a M; o segundo amostra depois do settle."
      : "One FF on Living Device: risk of M into logic. Two FF: first may go M; second samples after settle.",
  };
}

export type MetaState = {
  phase: MetaPhase;
  asyncIn: boolean;
  ff1: "0" | "1" | "M";
  ff2: "0" | "1" | "M";
  beats: number;
  metaEvents: number;
  /** armed: next clk may metastable */
  risk: boolean;
};

export function initialMetaState(): MetaState {
  return {
    phase: "idle",
    asyncIn: false,
    ff1: "0",
    ff2: "0",
    beats: 0,
    metaEvents: 0,
    risk: false,
  };
}

/** Raise/lower async pin (external world). */
export function toggleAsync(state: MetaState): MetaState {
  const asyncIn = !state.asyncIn;
  return {
    ...state,
    asyncIn,
    phase: asyncIn ? "async_arrive" : state.ff1 === "M" ? "sample_meta" : state.phase,
    risk: true, // changing near clk is the danger
  };
}

/**
 * One clock edge on the sync chain.
 * If risk+async change window → FF1 may go M; else captures async level.
 * FF2 captures FF1 only when FF1 is 0/1 (if M, FF2 keeps old — teaching simplification:
 * actually FF2 could also go M if samples M; we model FF2 holds until FF1 resolves).
 */
export function stepMetaClock(state: MetaState, rng: () => number = Math.random): MetaState {
  const beats = state.beats + 1;
  let ff1 = state.ff1;
  let ff2 = state.ff2;
  let metaEvents = state.metaEvents;
  let phase: MetaPhase = state.phase;
  let risk = state.risk;

  // FF2 samples previous FF1 if stable
  if (state.ff1 === "0" || state.ff1 === "1") {
    ff2 = state.ff1;
  }

  // FF1 samples async
  if (state.risk && rng() < 0.55) {
    ff1 = "M";
    metaEvents += 1;
    phase = "sample_meta";
  } else {
    ff1 = state.asyncIn ? "1" : "0";
    phase = ff1 === "1" ? "resolved1" : "resolved0";
  }

  // If was M, chance to resolve this edge before/with sample
  if (state.ff1 === "M") {
    // resolve M toward async or random rail
    ff1 = rng() < 0.5 ? (state.asyncIn ? "1" : "0") : rng() < 0.5 ? "0" : "1";
    phase = ff1 === "1" ? "resolved1" : "resolved0";
  }

  risk = false;
  if (ff2 === ff1 && (ff1 === "0" || ff1 === "1") && state.ff1 !== "M") {
    phase = "synced";
  }
  if (ff1 === "M") phase = "sample_meta";

  return {
    phase,
    asyncIn: state.asyncIn,
    ff1,
    ff2,
    beats,
    metaEvents,
    risk,
  };
}

/** Force a metastable teaching beat (deterministic demo). */
export function forceMetaSample(state: MetaState): MetaState {
  return {
    ...state,
    asyncIn: true,
    ff1: "M",
    phase: "sample_meta",
    metaEvents: state.metaEvents + 1,
    risk: false,
    beats: state.beats + 1,
  };
}


/** Short chip label for meta phase (dock). */
export function metaPhaseLabel(phase: MetaPhase, locale: LocaleId = "en"): string {
  const pt = locale === "pt-BR";
  switch (phase) {
    case "idle":
      return pt ? "idle" : "idle";
    case "async_arrive":
      return pt ? "async chega" : "async arrive";
    case "sample_meta":
      return pt ? "amostra M" : "sample M";
    case "resolved0":
      return pt ? "resolveu 0" : "resolved 0";
    case "resolved1":
      return pt ? "resolveu 1" : "resolved 1";
    case "synced":
      return pt ? "sincronizado" : "synced";
    default:
      return String(phase);
  }
}

export function isMetaCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.meta-sync" ||
    missionId === "sf.setup-hold" ||
    missionId === "sf.setup-live" ||
    missionId === "sf.timing-delay" ||
    missionId === "sf.reg-hold"
  ) {
    return true;
  }
  return /meta|sync|async|setup-hold/i.test(missionId);
}
