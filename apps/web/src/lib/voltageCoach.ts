import type { LocaleId } from "./i18n";
/**
 * Voltage / digital-abstraction coach — classify levels + driver/receiver compose.
 * Thin UI model over voltageSandbox.ts (MIT abs spine).
 */

import {
  CMOS_5V,
  TTL_LIKE,
  canCompose,
  classifyVoltage,
  noiseMarginHigh,
  noiseMarginLow,
  type LevelClass,
  type VoltageSpec,
} from "./voltageSandbox";

export type FamilyId = "cmos5" | "ttl";

export type VoltageSnap = {
  family: FamilyId;
  v: number;
  cls: LevelClass;
  clsLabel: string;
  spec: VoltageSpec;
  nml: number;
  nmh: number;
  composeOk: boolean;
  composeReasons: string[];
  blurb: string;
  title: string;
  /** preset probe voltages for the mission prompt */
  probes: { v: number; cls: LevelClass; note: string }[];
};

export function familySpec(id: FamilyId): VoltageSpec {
  return id === "ttl" ? TTL_LIKE : CMOS_5V;
}

export function clsLabel(c: LevelClass, locale: LocaleId = "en"): string {
  const pt = locale === "pt-BR";
  if (c === "valid0") return pt ? "0 válido" : "valid 0";
  if (c === "valid1") return pt ? "1 válido" : "valid 1";
  return pt ? "INVÁLIDO" : "INVALID";
}

export function buildVoltageSnap(opts: {
  family: FamilyId;
  v: number;
  /** other family as receiver when composing */
  receiverFamily?: FamilyId;
  locale?: LocaleId;
}): VoltageSnap {
  const pt = opts.locale === "pt-BR";
  const spec = familySpec(opts.family);
  const v = Math.max(0, Math.min(5.5, opts.v));
  const cls = classifyVoltage(v, spec);
  const nml = Math.round(noiseMarginLow(spec) * 100) / 100;
  const nmh = Math.round(noiseMarginHigh(spec) * 100) / 100;
  const receiver = familySpec(opts.receiverFamily ?? (opts.family === "ttl" ? "cmos5" : "ttl"));
  const comp = canCompose(spec, receiver);

  let blurb = pt
    ? "Níveis digitais são um contrato no Dispositivo Vivo: receptores definem VIL/VIH; drivers prometem VOL/VOH."
    : "Digital levels are a contract on Living Device: receivers define VIL/VIH; drivers promise VOL/VOH.";
  if (cls === "invalid") {
    blurb = pt
      ? `${v.toFixed(1)}V é proibido nesta família — não é 0 nem 1 legal no Dispositivo Vivo.`
      : `${v.toFixed(1)}V is forbidden for this family — not a legal 0 or 1 on Living Device.`;
  } else if (cls === "valid0") {
    blurb = pt
      ? `${v.toFixed(1)}V ≤ VIL=${spec.vilMax}V → 0 válido no Dispositivo Vivo. NML=${nml}V acima de VOL.`
      : `${v.toFixed(1)}V ≤ VIL=${spec.vilMax}V → valid 0 on Living Device. NML=${nml}V noise room above VOL.`;
  } else {
    blurb = pt
      ? `${v.toFixed(1)}V ≥ VIH=${spec.vihMin}V → 1 válido no Dispositivo Vivo. NMH=${nmh}V abaixo de VOH.`
      : `${v.toFixed(1)}V ≥ VIH=${spec.vihMin}V → valid 1 on Living Device. NMH=${nmh}V noise room below VOH.`;
  }
  if (!comp.ok) {
    const reason0 = comp.reasons[0] ?? "";
    const reason = pt
      ? reason0
          .replace("high level not recognized.", "nível alto não reconhecido.")
          .replace("low level not recognized.", "nível baixo não reconhecido.")
      : reason0;
    blurb += pt
      ? " Aviso de composição no Dispositivo Vivo: " + reason
      : " Compose warn on Living Device: " + reason;
  }

  const probes = [
    { v: 0.4, cls: classifyVoltage(0.4, spec), note: pt ? "perto de VOL" : "near VOL" },
    { v: 2.0, cls: classifyVoltage(2.0, spec), note: pt ? "meio / suspeito" : "mid / suspicious" },
    {
      v: 3.5,
      cls: classifyVoltage(3.5, spec),
      note: pt ? "depende da família" : "family-dependent",
    },
    { v: 4.8, cls: classifyVoltage(4.8, spec), note: pt ? "perto do trilho" : "near rail" },
  ];

  return {
    family: opts.family,
    v,
    cls,
    clsLabel: clsLabel(cls, opts.locale),
    spec,
    nml,
    nmh,
    composeOk: comp.ok,
    composeReasons: comp.reasons,
    blurb,
    title:
      opts.family === "ttl"
        ? pt
          ? "Níveis · estilo TTL"
          : "Levels · TTL-like"
        : pt
          ? "Níveis · CMOS 5V"
          : "Levels · CMOS 5V",
    probes,
  };
}

export function stepVoltage(v: number, delta = 0.5): number {
  const n = Math.round((v + delta) * 10) / 10;
  if (n > 5.0) return 0;
  if (n < 0) return 5;
  return n;
}

export function isVoltageCoachMission(missionId: string | null | undefined): boolean {
  if (!missionId) return false;
  if (
    missionId === "sf.voltage" ||
    missionId === "sf.cmos-inv" ||
    missionId === "sf.cmos-nand" ||
    missionId === "sf.gate1-boss"
  ) {
    return true;
  }
  return /voltage|valid_levels|abstraction/i.test(missionId);
}
