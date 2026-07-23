import type { LocaleId } from "./i18n";
/**
 * CMOS / valid-levels coach — inverter VTC + noise margins (MIT abs/cmos spine).
 * Pedagogical model, not SPICE: discrete Vin and region labels.
 */

export type VinNorm = 0 | 0.25 | 0.5 | 0.75 | 1;

export type LogicRegion =
  | "valid0"
  | "invalid"
  | "valid1"
  | "drive0"
  | "drive1";

export type CmosSnap = {
  vin: VinNorm;
  /** 0..1 normalized Vout */
  vout: number;
  vinLabel: string;
  voutLabel: string;
  regionIn: LogicRegion;
  regionOut: LogicRegion;
  pmosOn: boolean;
  nmosOn: boolean;
  path: "pullup" | "pulldown" | "fight" | "off";
  noiseMarginLow: number;
  noiseMarginHigh: number;
  blurb: string;
  title: string;
  yLogic: "0" | "1" | "X";
};

/** Classic teaching thresholds (normalized to VDD=1). */
export const LEVELS = {
  VOL: 0.1,
  VIL: 0.3,
  VIH: 0.7,
  VOH: 0.9,
} as const;

export function vinSteps(): VinNorm[] {
  return [0, 0.25, 0.5, 0.75, 1];
}

export function classifyVin(v: number): LogicRegion {
  if (v <= LEVELS.VIL) return "valid0";
  if (v >= LEVELS.VIH) return "valid1";
  return "invalid";
}

export function classifyVout(v: number): LogicRegion {
  if (v <= LEVELS.VOL) return "drive0";
  if (v >= LEVELS.VOH) return "drive1";
  return "invalid";
}

/**
 * Piecewise inverter VTC: strong rails, soft middle (illegal region).
 */
export function inverterVout(vin: number): number {
  const x = Math.min(1, Math.max(0, vin));
  if (x <= LEVELS.VIL) return 0.95;
  if (x >= LEVELS.VIH) return 0.05;
  const t = (x - LEVELS.VIL) / (LEVELS.VIH - LEVELS.VIL);
  return 0.95 - t * 0.9;
}

export function buildCmosSnap(vin: VinNorm, locale: LocaleId = "en"): CmosSnap {
  const vout = inverterVout(vin);
  const regionIn = classifyVin(vin);
  const regionOut = classifyVout(vout);
  // complementary switch (ideal teaching)
  const pmosOn = vin < 0.5;
  const nmosOn = vin > 0.5;
  let path: CmosSnap["path"] = "off";
  if (pmosOn && !nmosOn) path = "pullup";
  else if (nmosOn && !pmosOn) path = "pulldown";
  else if (pmosOn && nmosOn) path = "fight";
  else path = "off";

  const NML = LEVELS.VIL - LEVELS.VOL;
  const NMH = LEVELS.VOH - LEVELS.VIH;

  let yLogic: CmosSnap["yLogic"] = "X";
  if (vout >= LEVELS.VIH) yLogic = "1";
  else if (vout <= LEVELS.VIL) yLogic = "0";

  const pt = locale === "pt-BR";
  let blurb = pt
    ? "pMOS em cima, nMOS embaixo — caminhos complementares restauram os trilhos. Y no Dispositivo Vivo é a lâmpada digital."
    : "pMOS up, nMOS down — complementary paths restore full rails. Living Device Y is the digital lamp.";
  if (regionIn === "invalid") {
    blurb = pt
      ? "Vin na faixa proibida — Y mole/X no Dispositivo Vivo. Fique fora de VIL…VIH para níveis válidos."
      : "Vin in the forbidden band — Living Device Y goes mushy/X. Stay outside VIL…VIH for valid levels.";
  } else if (path === "pullup") {
    blurb = pt
      ? "Vin baixo → pMOS ON, nMOS OFF → pull-up a VDD. Y=1 válido no Dispositivo Vivo."
      : "Vin low → pMOS ON, nMOS OFF → pull-up to VDD. Living Device Y driven valid 1.";
  } else if (path === "pulldown") {
    blurb = pt
      ? "Vin alto → nMOS ON, pMOS OFF → pull-down a GND. Y=0 válido no Dispositivo Vivo."
      : "Vin high → nMOS ON, pMOS OFF → pull-down to GND. Living Device Y driven valid 0.";
  } else if (path === "fight") {
    blurb = pt
      ? "Ambos parcialmente ligados no meio — crowbar / borda lenta. Y no Dispositivo Vivo não é 0/1 limpo — não segure Vin aqui."
      : "Both devices partly on near midrail — crowbar / slow edge. Living Device Y is not a clean 0/1 — don't hold Vin here.";
  }

  const pct = (v: number) => `${Math.round(v * 100)}%VDD`;

  return {
    vin,
    vout,
    vinLabel: pct(vin),
    voutLabel: pct(vout),
    regionIn,
    regionOut,
    pmosOn,
    nmosOn,
    path,
    noiseMarginLow: Math.round(NML * 100) / 100,
    noiseMarginHigh: Math.round(NMH * 100) / 100,
    blurb,
    title: pt ? "CMOS INV · níveis · Y" : "CMOS INV · levels · Y",
    yLogic,
  };
}

export function nextVin(v: VinNorm): VinNorm {
  const s = vinSteps();
  const i = s.indexOf(v);
  return s[(i + 1) % s.length]!;
}

export function isCmosCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.cmos-inv" ||
    missionId === "sf.cmos-nand" ||
    missionId === "sf.gate1-boss"
  ) {
    return true;
  }
  return /cmos|valid_levels|voltage|fet/i.test(missionId);
}
