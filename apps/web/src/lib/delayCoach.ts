import type { LocaleId } from "./i18n";
/**
 * Contamination / propagation delay coach — gates are not instant (MIT timing spine).
 * Discrete timeline: hold → contaminate → settle.
 */

export type DelayPhase = "before" | "hold" | "contaminate" | "settled";

export type DelaySnap = {
  a: 0 | 1;
  yOld: 0 | 1;
  yNow: 0 | 1 | "X";
  t: number;
  tcd: number;
  tpd: number;
  phase: DelayPhase;
  blurb: string;
  title: string;
  timeline: { t: number; label: string; y: string }[];
};

export function inverterY(a: 0 | 1): 0 | 1 {
  return a ? 0 : 1;
}

export function phaseAt(t: number, tcd: number, tpd: number): DelayPhase {
  if (t < 0) return "before";
  if (t < tcd) return "hold";
  if (t < tpd) return "contaminate";
  return "settled";
}

export function yAt(opts: {
  t: number;
  aNew: 0 | 1;
  yOld: 0 | 1;
  tcd: number;
  tpd: number;
}): 0 | 1 | "X" {
  const p = phaseAt(opts.t, opts.tcd, opts.tpd);
  if (p === "before" || p === "hold") return opts.yOld;
  if (p === "contaminate") return "X";
  return inverterY(opts.aNew);
}

export function buildDelaySnap(opts: {
  a: 0 | 1;
  /** time since A last flipped; -1 = idle steady */
  t: number;
  tcd?: number;
  tpd?: number;
  locale?: LocaleId;
}): DelaySnap {
  const tcd = opts.tcd ?? 1;
  const tpd = opts.tpd ?? 3;
  const a = opts.a;
  const yFinal = inverterY(a);
  // yOld is previous steady = NOT(~a) wait: before flip A was 1-a
  const aOld = (a ? 0 : 1) as 0 | 1;
  const yOld = inverterY(aOld);
  const t = opts.t;
  const phase = t < 0 ? "settled" : phaseAt(t, tcd, tpd);
  const yNow =
    t < 0 ? yFinal : yAt({ t, aNew: a, yOld, tcd, tpd });
  const pt = opts.locale === "pt-BR";

  let blurb = pt
    ? "tcd: mais cedo Y pode mudar (contaminação). tpd: mais tarde Y deve valer (propagação). Olhe Y no Dispositivo Vivo."
    : "tcd: earliest Y may move (contamination). tpd: latest Y must be valid (propagation). Watch Y on Living Device.";
  if (t < 0) {
    blurb = pt
      ? `Estável no Dispositivo Vivo: A=${a} → Y=${yFinal}. Inverta A para ver tcd/tpd.`
      : `Steady on Living Device: A=${a} → Y=${yFinal}. Flip A to watch tcd/tpd windows.`;
  } else if (phase === "hold") {
    blurb = pt
      ? `t=${t} < tcd=${tcd}: Y ainda ${yOld} no Dispositivo Vivo (antigo). Contaminação ainda não.`
      : `t=${t} < tcd=${tcd}: Living Device Y still ${yOld} (old). Contamination not yet.`;
  } else if (phase === "contaminate") {
    blurb = pt
      ? `tcd ≤ t < tpd: Y pode ser X no Dispositivo Vivo — não amostrar (primo de hold/setup).`
      : `tcd ≤ t < tpd: Living Device Y may be X — don't sample (hold/setup cousin).`;
  } else {
    blurb = pt
      ? `t ≥ tpd=${tpd}: Y estabilizou em ${yFinal} no Dispositivo Vivo. Seguro capturar se o caminho for lento o bastante.`
      : `t ≥ tpd=${tpd}: Living Device Y settled to ${yFinal}. Safe to capture on a slow enough path.`;
  }

  const timeline = [
    { t: 0, label: pt ? "A muda" : "A flips", y: String(yOld) },
    { t: tcd, label: "tcd", y: "X…" },
    { t: tpd, label: "tpd", y: String(yFinal) },
  ];

  return {
    a,
    yOld,
    yNow,
    t,
    tcd,
    tpd,
    phase: t < 0 ? "settled" : phase,
    blurb,
    title: pt ? "Atraso de porta · NOT" : "Gate delay · NOT",
    timeline,
  };
}

export function stepDelayTime(t: number, tpd: number): number {
  if (t < 0) return 0;
  if (t >= tpd) return -1; // back to steady
  return t + 1;
}

export function isDelayCoachMission(
  missionId: string | null | undefined,
): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.timing-delay" ||
    missionId === "sf.setup-hold" ||
    missionId === "sf.setup-live" ||
    missionId === "sf.reg-hold"
  ) {
    return true;
  }
  return /timing|delay|contam|prop/i.test(missionId);
}
