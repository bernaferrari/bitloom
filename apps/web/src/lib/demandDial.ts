/**
 * Living Device demand dial — display-first throughput pressure.
 * Pure model: no DOM. Studio chrome maps levels → resolution/refresh/color.
 */
export type DemandLevel = 0 | 1 | 2 | 3 | 4 | 5;

export type DemandProfile = {
  level: DemandLevel;
  /** Square display edge length in pixels. */
  resolution: number;
  /** Target refresh rate (Hz). */
  refreshHz: number;
  /** Color depth bits per pixel. */
  colorBits: number;
  /** Approximate pixels × refresh demand units. */
  pixelHz: number;
  /** Friendly label key fragment for UI. */
  tier: "lamp" | "matrix" | "color" | "panel" | "console" | "computer";
};

const TABLE: DemandProfile[] = [
  { level: 0, resolution: 1, refreshHz: 1, colorBits: 1, pixelHz: 1, tier: "lamp" },
  { level: 1, resolution: 8, refreshHz: 15, colorBits: 1, pixelHz: 8 * 8 * 15, tier: "matrix" },
  { level: 2, resolution: 16, refreshHz: 30, colorBits: 4, pixelHz: 16 * 16 * 30, tier: "color" },
  { level: 3, resolution: 32, refreshHz: 30, colorBits: 8, pixelHz: 32 * 32 * 30, tier: "panel" },
  { level: 4, resolution: 64, refreshHz: 60, colorBits: 8, pixelHz: 64 * 64 * 60, tier: "console" },
  { level: 5, resolution: 128, refreshHz: 60, colorBits: 16, pixelHz: 128 * 128 * 60, tier: "computer" },
];

export function demandProfile(level: number): DemandProfile {
  const i = Math.max(0, Math.min(TABLE.length - 1, Math.round(level)));
  return TABLE[i]!;
}

export function raiseDemand(level: number): DemandProfile {
  return demandProfile(level + 1);
}

export function easeDemand(level: number): DemandProfile {
  return demandProfile(level - 1);
}

/** True when measured pixel throughput meets or exceeds demand. */
export function demandMet(profile: DemandProfile, measuredPixelHz: number): boolean {
  return measuredPixelHz + 1e-6 >= profile.pixelHz;
}

/** Rough capacity from cycle rate and pixels produced per cycle. */
export function estimatePixelHz(cps: number, pixelsPerCycle: number): number {
  return Math.max(0, cps) * Math.max(0, pixelsPerCycle);
}

export function demandLevels(): DemandProfile[] {
  return TABLE.slice();
}
