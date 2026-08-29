/**
 * Living digital-abstraction sandbox (Voltage Gatehouse).
 * Continuous volts → valid 0 / invalid / valid 1 — not SPICE.
 */

export type VoltageSpec = {
  /** Max voltage still a valid 0. */
  volMax: number;
  /** Min voltage still a valid 1. */
  vohMin: number;
  /** Max input recognized as 0. */
  vilMax: number;
  /** Min input recognized as 1. */
  vihMin: number;
};

export type LevelClass = "valid0" | "invalid" | "valid1";

export const TTL_LIKE: VoltageSpec = {
  volMax: 0.4,
  vohMin: 2.4,
  vilMax: 0.8,
  vihMin: 2.0,
};

export const CMOS_5V: VoltageSpec = {
  volMax: 0.5,
  vohMin: 4.5,
  vilMax: 1.5,
  vihMin: 3.5,
};

export function classifyVoltage(v: number, spec: VoltageSpec): LevelClass {
  if (v <= spec.vilMax) return "valid0";
  if (v >= spec.vihMin) return "valid1";
  return "invalid";
}

export function noiseMarginLow(spec: VoltageSpec): number {
  return spec.vilMax - spec.volMax;
}

export function noiseMarginHigh(spec: VoltageSpec): number {
  return spec.vohMin - spec.vihMin;
}

/** Can driver compose into receiver? */
export function canCompose(
  driver: VoltageSpec,
  receiver: VoltageSpec,
): {
  ok: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  if (driver.vohMin < receiver.vihMin) {
    reasons.push(`VOH(${driver.vohMin}) < VIH(${receiver.vihMin}) — high level not recognized.`);
  }
  if (driver.volMax > receiver.vilMax) {
    reasons.push(`VOL(${driver.volMax}) > VIL(${receiver.vilMax}) — low level not recognized.`);
  }
  return { ok: reasons.length === 0, reasons };
}

export function inverterAnalog(vin: number, spec: VoltageSpec = CMOS_5V): number {
  // Smooth teaching curve: high in → low out
  const mid = (spec.vilMax + spec.vihMin) / 2;
  const k = 8 / Math.max(0.5, spec.vihMin - spec.vilMax);
  const s = 1 / (1 + Math.exp(-k * (vin - mid)));
  const vdd = Math.max(5, spec.vohMin + 0.5);
  return vdd * (1 - s);
}
