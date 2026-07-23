/**
 * One-hot / mutex coach — exactly-one lamp safety (MIT FSM encoding spine).
 */

import type { LocaleId } from "./i18n";

export type MutexLamps = { g: 0 | 1; y: 0 | 1; r: 0 | 1 };

export type MutexKind = "zero" | "one" | "multi";

export type MutexSnap = {
  lamps: MutexLamps;
  kind: MutexKind;
  safe: 0 | 1;
  popcount: number;
  blurb: string;
  title: string;
  boolLine: string;
  /** decoder demo: AB → one-hot Y0..Y3 */
  dec?: { a: 0 | 1; b: 0 | 1; y: [0 | 1, 0 | 1, 0 | 1, 0 | 1] };
};

export function popcount3(l: MutexLamps): number {
  return l.g + l.y + l.r;
}

export function mutexKind(l: MutexLamps): MutexKind {
  const n = popcount3(l);
  if (n === 0) return "zero";
  if (n === 1) return "one";
  return "multi";
}

export function buildMutexSnap(
  lamps: MutexLamps,
  locale: LocaleId = "en",
): MutexSnap {
  const pt = locale === "pt-BR";
  const kind = mutexKind(lamps);
  const safe = (kind === "one" ? 1 : 0) as 0 | 1;
  const popcount = popcount3(lamps);
  let blurb = pt
    ? "SAFE iff exatamente uma lâmpada acesa no Dispositivo Vivo — mutex / one-hot."
    : "SAFE iff exactly one lamp is hot on Living Device — mutex / one-hot encoding check.";
  if (kind === "one") {
    const which = lamps.g ? "G" : lamps.y ? "Y" : "R";
    blurb = pt
      ? `SAFE=1 · só ${which} acesa no Dispositivo Vivo. Tráfego legal / estado one-hot.`
      : `SAFE=1 · only ${which} hot on Living Device. Legal traffic / one-hot state.`;
  } else if (kind === "zero") {
    blurb = pt
      ? "SAFE=0 · zero-hot no Dispositivo Vivo — nenhuma fase dirigida (travado / ilegal)."
      : "SAFE=0 · zero-hot on Living Device — no phase driven (stuck / illegal).";
  } else {
    blurb = pt
      ? "SAFE=0 · multi-hot no Dispositivo Vivo — bug classe dois verdes; pegue com lógica mutex."
      : "SAFE=0 · multi-hot on Living Device — two-greens class bug; catch with mutex logic.";
  }
  const boolLine =
    "SAFE = (G∧¬Y∧¬R) ∨ (¬G∧Y∧¬R) ∨ (¬G∧¬Y∧R)";

  return {
    lamps,
    kind,
    safe,
    popcount,
    blurb,
    title: pt ? "Mutex one-hot · SAFE · SAFE" : "One-hot mutex · SAFE · SAFE",
    boolLine,
  };
}

export function buildDecoderSnap(a: 0 | 1, b: 0 | 1): MutexSnap["dec"] {
  // Y0=¬A¬B, Y1=A¬B, Y2=¬A B, Y3=A B  (as mission) — note mission says Y1=A¬B, Y2=¬AB
  const y0 = (!a && !b ? 1 : 0) as 0 | 1;
  const y1 = (a && !b ? 1 : 0) as 0 | 1;
  const y2 = (!a && b ? 1 : 0) as 0 | 1;
  const y3 = (a && b ? 1 : 0) as 0 | 1;
  return { a, b, y: [y0, y1, y2, y3] };
}

export function toggleLamp(
  lamps: MutexLamps,
  key: keyof MutexLamps,
): MutexLamps {
  return { ...lamps, [key]: lamps[key] ? 0 : 1 };
}

/** Cycle legal G→Y→R one-hot */
export function nextLegalPhase(lamps: MutexLamps): MutexLamps {
  if (lamps.g) return { g: 0, y: 1, r: 0 };
  if (lamps.y) return { g: 0, y: 0, r: 1 };
  return { g: 1, y: 0, r: 0 };
}

/** Traffic mission: lamps from 2-bit phase Q1Q0. */
export type TrafficPhase = 0 | 1 | 2 | 3; // 00 G, 01 Y, 10 R, 11 illegal multi/zero teaching

export function trafficLampsFromQ(q1: 0 | 1, q0: 0 | 1): MutexLamps {
  // G=¬Q1¬Q0, Y=¬Q1Q0, R=Q1  (mission goal)
  const g = (!q1 && !q0 ? 1 : 0) as 0 | 1;
  const y = (!q1 && q0 ? 1 : 0) as 0 | 1;
  const r = (q1 ? 1 : 0) as 0 | 1;
  return { g, y, r };
}

export type TrafficPhaseSnap = MutexSnap & {
  q1: 0 | 1;
  q0: 0 | 1;
  phaseLabel: string;
  decodeLine: string;
};

export function buildTrafficPhaseSnap(
  q1: 0 | 1,
  q0: 0 | 1,
  locale: LocaleId = "en",
): TrafficPhaseSnap {
  const pt = locale === "pt-BR";
  const lamps = trafficLampsFromQ(q1, q0);
  const base = buildMutexSnap(lamps, locale);
  const code = `${q1}${q0}`;
  const phaseLabel =
    code === "00"
      ? pt
        ? "fase G"
        : "G phase"
      : code === "01"
        ? pt
          ? "fase Y"
          : "Y phase"
        : code === "10"
          ? pt
            ? "fase R"
            : "R phase"
          : pt
            ? "Q=11 · confira lâmpadas"
            : "Q=11 · check lamps";
  return {
    ...base,
    title: pt ? "Fases do tráfego · Q→lâmpadas" : "Traffic phases · Q→lamps",
    q1,
    q0,
    phaseLabel,
    decodeLine: "G=¬Q1¬Q0 · Y=¬Q1Q0 · R=Q1",
    blurb:
      base.kind === "one"
        ? pt
          ? `${phaseLabel}: exatamente uma lâmpada — encode one-hot legal do contador.`
          : `${phaseLabel}: exactly one lamp — legal one-hot encode of the counter.`
        : pt
          ? `${phaseLabel}: popcount de lâmpadas=${base.popcount}. R=Q1 faz Q=11 ainda afirmar R (sem G/Y).`
          : `${phaseLabel}: lamp popcount=${base.popcount}. R=Q1 means Q=11 still asserts R (and not G/Y).`,
  };
}

export function nextTrafficQ(q1: 0 | 1, q0: 0 | 1): { q1: 0 | 1; q0: 0 | 1 } {
  const n = (q1 * 2 + q0 + 1) & 3;
  return { q1: ((n >> 1) & 1) as 0 | 1, q0: (n & 1) as 0 | 1 };
}

export function isMutexCoachMission(
  missionId: string | null | undefined,
): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.mutex-light" ||
    missionId === "sf.traffic" ||
    missionId === "sf.dec24" ||
    missionId === "sf.fsm-door"
  ) {
    return true;
  }
  return /mutex|one-?hot|traffic|dec24|decoder/i.test(missionId);
}
