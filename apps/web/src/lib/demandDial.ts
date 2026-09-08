/**
 * Living Device demand dial — display-first throughput pressure.
 * Pure model: no DOM. Studio chrome maps levels → resolution/refresh/color.
 *
 * Capacity is board-derived (emitters, sealed chips, hierarchy depth) so raising
 * demand can starve until the player redesigns / Make Chips / stamps — still
 * optional, never a FOMO timer.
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
  /**
   * Soft capacity units required to keep this tier flowing.
   * 1 ≈ one lit emitter or sealed chip contribution.
   */
  capacityNeed: number;
  /**
   * Finite display order for the transaction-backed workload slice.
   * This is a per-run target, never a timer or an accumulating currency.
   */
  transactionTarget?: number;
  /** Modeled per-frame settling budget in picoseconds, never wall-clock pressure. */
  deadlinePs?: number;
};

const TABLE: DemandProfile[] = [
  // Act I: one lamp is enough. Tier 1 still reachable with a small board.
  {
    level: 0,
    resolution: 1,
    refreshHz: 1,
    colorBits: 1,
    pixelHz: 1,
    tier: "lamp",
    capacityNeed: 1,
    transactionTarget: 1,
  },
  {
    level: 1,
    resolution: 8,
    refreshHz: 15,
    colorBits: 1,
    pixelHz: 8 * 8 * 15,
    tier: "matrix",
    capacityNeed: 3,
    transactionTarget: 8,
  },
  // Tier 2: first real redesign pressure — a few lamps OR one sealed chip.
  {
    level: 2,
    resolution: 16,
    refreshHz: 30,
    colorBits: 4,
    pixelHz: 16 * 16 * 30,
    tier: "color",
    capacityNeed: 8,
    transactionTarget: 16,
  },
  // Tier 3+: Make Chip / stamp becomes the honest path (not gate spam).
  {
    level: 3,
    resolution: 32,
    refreshHz: 30,
    colorBits: 8,
    pixelHz: 32 * 32 * 30,
    tier: "panel",
    capacityNeed: 16,
    transactionTarget: 32,
  },
  {
    level: 4,
    resolution: 64,
    refreshHz: 60,
    colorBits: 8,
    pixelHz: 64 * 64 * 60,
    tier: "console",
    capacityNeed: 28,
    transactionTarget: 64,
    deadlinePs: 1000,
  },
  {
    level: 5,
    resolution: 128,
    refreshHz: 60,
    colorBits: 16,
    pixelHz: 128 * 128 * 60,
    tier: "computer",
    capacityNeed: 48,
    transactionTarget: 64,
    deadlinePs: 250,
  },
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

/** Inputs that estimate factory capacity for Demand Dial teeth. */
export type DemandBoardFacts = {
  /** LED / PIXEL / OUTPUT emitters on the board. */
  emitters: number;
  /** Sealed Make Chip instances (C-SUBCIRCUIT). */
  sealedChips: number;
  /** Distinct folded module definitions in inventory. */
  moduleDefs?: number;
  /** Hierarchy depth / parent chain length (0 = top). */
  hierarchyDepth?: number;
  /** Optional gate count boost (diminishing). */
  gates?: number;
};

/**
 * Board-derived capacity units. Sealed chips and depth matter more than raw gates —
 * the factory fantasy: stamp width, don't spam gates.
 */
export function estimateBoardCapacity(facts: DemandBoardFacts): number {
  const emitters = Math.max(0, facts.emitters | 0);
  const chips = Math.max(0, facts.sealedChips | 0);
  const defs = Math.max(0, facts.moduleDefs ?? 0);
  const depth = Math.max(0, facts.hierarchyDepth ?? 0);
  const gates = Math.max(0, facts.gates ?? 0);
  // Emitters cover Act I; chips/depth unlock higher tiers without FOMO timers.
  const fromEmitters = emitters;
  const fromChips = chips * 4 + defs * 2;
  const fromDepth = depth * 6;
  const fromGates = Math.min(12, Math.floor(gates / 8));
  return fromEmitters + fromChips + fromDepth + fromGates;
}

/** True when board capacity covers this demand tier. */
export function capacityMet(profile: DemandProfile, capacity: number): boolean {
  return capacity + 1e-6 >= profile.capacityNeed;
}

/**
 * Bottleneck kind for coach copy — never blocks mission clear, only Flowing/Starved.
 */
export type DemandBottleneck = "none" | "emitters" | "chips" | "depth" | "throughput";

export function classifyDemandBottleneck(args: {
  profile: DemandProfile;
  capacity: number;
  facts: DemandBoardFacts;
  flowingPixels: boolean;
}): DemandBottleneck {
  if (capacityMet(args.profile, args.capacity) && args.flowingPixels) return "none";
  if (!capacityMet(args.profile, args.capacity)) {
    if (
      (args.facts.sealedChips | 0) + (args.facts.moduleDefs ?? 0) <
      Math.ceil(args.profile.level / 2)
    ) {
      return args.profile.level >= 2 ? "chips" : "emitters";
    }
    if ((args.facts.hierarchyDepth ?? 0) < 1 && args.profile.level >= 3) return "depth";
    if ((args.facts.emitters | 0) < args.profile.capacityNeed) return "emitters";
    return "chips";
  }
  return "throughput";
}
