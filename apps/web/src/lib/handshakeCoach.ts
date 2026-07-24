/**
 * Ready/valid handshake coach — transfer + backpressure (MIT interconnect hygiene).
 */

import type { LocaleId } from "./i18n";

export type HsPhase = "idle" | "stall" | "transfer";

export type HsSnap = {
  valid: boolean;
  ready: boolean;
  phase: HsPhase;
  transfers: number;
  stallBeats: number;
  lastNote: string;
  blurb: string;
  title: string;
  fire: boolean;
};

export function phaseOf(valid: boolean, ready: boolean): HsPhase {
  if (valid && ready) return "transfer";
  if (valid && !ready) return "stall";
  return "idle";
}

export function buildHsSnap(opts: {
  valid: boolean;
  ready: boolean;
  transfers: number;
  stallBeats: number;
  lastNote?: string;
  locale?: LocaleId;
}): HsSnap {
  const pt = opts.locale === "pt-BR";
  const phase = phaseOf(opts.valid, opts.ready);
  const fire = phase === "transfer";
  let blurb = pt
    ? "Transferência quando VALID∧READY no mesmo ciclo no Dispositivo Vivo — senão backpressure segura o dado."
    : "Transfer when VALID∧READY same cycle on Living Device — else backpressure holds data.";
  if (phase === "transfer") {
    blurb = pt
      ? "FIRE: VALID∧READY altos — um beat de payload no Dispositivo Vivo. Produtor pode baixar VALID em seguida."
      : "FIRE: both high — one beat of payload moves on Living Device. Producer may drop VALID next.";
  } else if (phase === "stall") {
    blurb = pt
      ? "STALL: VALID sem READY — produtor mantém dado estável no Dispositivo Vivo (backpressure)."
      : "STALL: VALID without READY — producer holds data stable on Living Device (backpressure).";
  } else if (!opts.valid && opts.ready) {
    blurb = pt
      ? "Consumidor pronto, produtor quieto — idle no Dispositivo Vivo. Não é erro."
      : "Consumer ready, producer quiet — idle on Living Device. Not an error.";
  } else {
    blurb = pt
      ? "Ambos baixos — link idle no Dispositivo Vivo. Suba VALID com dado bom; READY quando o sink puder receber."
      : "Both low — link idle on Living Device. Raise VALID when data is good; READY when sink can take it.";
  }

  return {
    valid: opts.valid,
    ready: opts.ready,
    phase,
    transfers: opts.transfers,
    stallBeats: opts.stallBeats,
    lastNote: opts.lastNote ?? "",
    blurb,
    title: pt ? "Link ready/valid" : "Ready/valid link",
    fire,
  };
}

/** One beat: if fire, count transfer; if stall, count stall beat. */
export function stepHandshake(opts: {
  valid: boolean;
  ready: boolean;
  transfers: number;
  stallBeats: number;
  locale?: LocaleId;
}): {
  transfers: number;
  stallBeats: number;
  note: string;
  phase: HsPhase;
} {
  const pt = opts.locale === "pt-BR";
  const phase = phaseOf(opts.valid, opts.ready);
  if (phase === "transfer") {
    return {
      transfers: opts.transfers + 1,
      stallBeats: opts.stallBeats,
      note: pt
        ? `Ciclo de transferência #${opts.transfers + 1} · VALID∧READY`
        : `Beat transfer #${opts.transfers + 1} · VALID∧READY`,
      phase,
    };
  }
  if (phase === "stall") {
    return {
      transfers: opts.transfers,
      stallBeats: opts.stallBeats + 1,
      note: pt
        ? `Ciclo de espera #${opts.stallBeats + 1} · segure o payload`
        : `Stall beat #${opts.stallBeats + 1} · hold payload`,
      phase,
    };
  }
  return {
    transfers: opts.transfers,
    stallBeats: opts.stallBeats,
    note: pt ? "Ciclo ocioso · sem disparo" : "Idle beat · no fire",
    phase,
  };
}

export function isHandshakeCoachMission(
  missionId: string | null | undefined,
): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.handshake" ||
    missionId === "sf.ready-valid" ||
    missionId === "sf.datapath1" ||
    missionId === "sf.pipe-hazard" ||
    missionId === "sf.cache-hit"
  ) {
    return true;
  }
  return /handshake|ready|valid|skid|stream/i.test(missionId);
}
