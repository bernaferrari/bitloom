/**
 * Living Device — maps board emitters (LED / PIXEL / OUTPUT) onto the
 * Demand Dial grid so display pressure is visible and measurable.
 */
import type { DemandBottleneck, DemandBoardFacts, DemandProfile } from "./demandDial";
import {
  capacityMet,
  classifyDemandBottleneck,
  demandMet,
  estimateBoardCapacity,
  estimatePixelHz,
} from "./demandDial";
import type { ThroughputSnapshot } from "./throughput";
import type { FactoryTransactionMetrics } from "./factoryTransactions";
import { evaluateDemandEconomy, type DemandEconomySnapshot } from "./demandEconomy";
export type LivingLogic = "0" | "1" | "X" | "Z" | string;

export type LivingEmitter = {
  id: string;
  typeId: string;
  x: number;
  y: number;
  /** Optional pin/node key into sim values. */
  nodeKey?: string;
};

export type LivingCell = {
  /** Emitter id when mapped; null = empty socket (starved coverage). */
  emitterId: string | null;
  lit: boolean;
  value: LivingLogic | null;
};

export type LivingDeviceSnapshot = {
  /** UI grid edge (capped for legibility). */
  grid: number;
  /** Demand-native resolution edge. */
  demandResolution: number;
  cells: LivingCell[];
  emitterCount: number;
  litCount: number;
  /** How many sockets the current demand tier wants lit-capable. */
  socketsNeeded: number;
  /** Emitters covering sockets (capped at socketsNeeded). */
  coverage: number;
  /** True when enough emitters exist for this demand tier. */
  coverageMet: boolean;
  /** Throughput-style score used with demandMet(). */
  measuredPixelHz: number;
  /** True only for simulated-time or declared-clock trace measurements. */
  throughputVerified: boolean;
  flowing: boolean;
  /** Board-derived factory capacity units. */
  capacity: number;
  /** Capacity required by current demand tier. */
  capacityNeed: number;
  /** True when capacity covers the tier. */
  capacityOk: boolean;
  /** Canonical workload evidence when the transaction-backed slice is active. */
  acceptedTransactions: number;
  backpressuredTransactions: number;
  transactionCausalIds: readonly string[];
  /** Finite order/fulfilment ledger for the selected Demand Dial tier. */
  economy: DemandEconomySnapshot;
  /** Coach bottleneck — never blocks mission clear. */
  bottleneck: DemandBottleneck;
};

const EMITTER_TYPES = new Set(["C-LED", "C-PIXEL", "C-OUTPUT"]);

/** Cap on-screen matrix so 128× demand still fits a calm HUD. */
export const LIVING_GRID_CAP = 16;

export function isLivingEmitterType(typeId: string): boolean {
  return EMITTER_TYPES.has(typeId);
}

export function sortEmitters(emitters: LivingEmitter[]): LivingEmitter[] {
  return emitters.slice().sort((a, b) => a.y - b.y || a.x - b.x || a.id.localeCompare(b.id));
}

/**
 * Resolve a sim value for an emitter using explicit node key, then id-prefix scan.
 */
export function resolveEmitterValue(
  emitter: LivingEmitter,
  values: Record<string, LivingLogic> | null | undefined,
): LivingLogic | null {
  if (!values) return null;
  if (emitter.nodeKey && emitter.nodeKey in values) return values[emitter.nodeKey] ?? null;
  const direct = values[emitter.id];
  if (direct != null) return direct;
  // Common engine keys: `${id}.a`, `${id}:a`, label pins
  const hit = Object.keys(values).find(
    (k) => k === emitter.id || k.startsWith(`${emitter.id}.`) || k.startsWith(`${emitter.id}:`),
  );
  return hit ? (values[hit] ?? null) : null;
}

export function isLitValue(v: LivingLogic | null | undefined): boolean {
  if (v == null) return false;
  return v === "1" || v === "true" || (v as unknown) === 1 || (v as unknown) === true;
}

export function socketsForDemand(profile: DemandProfile): number {
  const full = Math.max(1, profile.resolution * profile.resolution);
  // Soft coverage ladder: empty sockets still visualize pressure, but Act I does not
  // require dropping 64 discrete LEDs before the first Make Chip.
  const softByLevel = [1, 8, 16, 32, 64, 64] as const;
  const soft = softByLevel[Math.max(0, Math.min(5, profile.level))] ?? full;
  return Math.min(full, soft, LIVING_GRID_CAP * LIVING_GRID_CAP);
}

export function gridEdgeForDemand(profile: DemandProfile): number {
  // Visual matrix follows demand resolution (capped). Coverage uses the soft ladder.
  return Math.max(1, Math.min(LIVING_GRID_CAP, profile.resolution));
}

export function sampleLivingDevice(args: {
  profile: DemandProfile;
  emitters: LivingEmitter[];
  values?: Record<string, LivingLogic> | null;
  /** Deterministic trace/design measurement used to prove refresh throughput. */
  throughput?: Pick<ThroughputSnapshot, "cps" | "demandEligible"> | null;
  /**
   * @deprecated Host-observed calls/sec cannot prove modeled circuit throughput.
   * Kept temporarily so older callers render coverage without granting demand.
   */
  cps?: number;
  simRunning?: boolean;
  /** Optional factory facts for Demand Dial teeth (chips / depth). */
  board?: DemandBoardFacts | null;
  /** Optional canonical transaction evidence for the bounded Display Foundry slice. */
  transactions?: Pick<
    FactoryTransactionMetrics,
    "acceptedTransactions" | "accepted" | "throughputPerNs" | "backpressured"
  > | null;
}): LivingDeviceSnapshot {
  const profile = args.profile;
  const sorted = sortEmitters(args.emitters.filter((e) => isLivingEmitterType(e.typeId)));
  const socketsNeeded = socketsForDemand(profile);
  const grid = gridEdgeForDemand(profile);
  const cellCount = grid * grid;
  const values = args.values ?? null;

  const cells: LivingCell[] = [];
  let litCount = 0;
  for (let i = 0; i < cellCount; i++) {
    const em = sorted[i];
    if (!em) {
      cells.push({ emitterId: null, lit: false, value: null });
      continue;
    }
    const value = resolveEmitterValue(em, values);
    const lit = isLitValue(value);
    if (lit) litCount += 1;
    cells.push({ emitterId: em.id, lit, value });
  }

  const coverage = Math.min(sorted.length, socketsNeeded);
  const coverageMet = sorted.length >= socketsNeeded;

  const facts: DemandBoardFacts = {
    emitters: sorted.length,
    sealedChips: args.board?.sealedChips ?? 0,
    moduleDefs: args.board?.moduleDefs ?? 0,
    hierarchyDepth: args.board?.hierarchyDepth ?? 0,
    gates: args.board?.gates ?? 0,
  };
  const capacity = estimateBoardCapacity(facts);
  const capacityOk = capacityMet(profile, capacity);

  // Soft demand target: sockets × refresh (not full resolution²) so Act I stays fair.
  const targetPixelHz = Math.max(1, socketsNeeded * profile.refreshHz);
  const pixelsPerCycle = Math.max(1, coverage);
  const throughputVerified = Boolean(
    args.simRunning &&
    args.throughput?.demandEligible &&
    Number.isFinite(args.throughput.cps) &&
    args.throughput.cps > 0,
  );
  const transactionBacked = args.transactions != null;
  const economy = evaluateDemandEconomy(profile, args.transactions);
  const modeledCps = transactionBacked
    ? Math.max(0, args.transactions?.throughputPerNs ?? 0) * 1_000_000_000
    : throughputVerified
      ? Math.max(0, args.throughput?.cps ?? 0)
      : 0;
  // Native transactions already count pixels, not cycles. Multiplying by the
  // number of lanes a second time would inflate throughput quadratically.
  const measuredPixelHz = transactionBacked
    ? modeledCps
    : estimatePixelHz(modeledCps, pixelsPerCycle);
  const pixelsOk = transactionBacked
    ? demandMet({ ...profile, pixelHz: targetPixelHz }, measuredPixelHz)
    : throughputVerified && demandMet({ ...profile, pixelHz: targetPixelHz }, measuredPixelHz);

  // Coverage/capacity remain useful while paused, but only an executed,
  // time-based trace can put the device in Flowing state.
  const glowing = Boolean(args.simRunning && (litCount > 0 || modeledCps > 0));
  // The transaction-backed Display Foundry slice proves success from actual
  // accepted workload, not board-point capacity. Untouched missions retain
  // the legacy capacity path because they do not provide transaction evidence.
  const flowing =
    coverageMet &&
    (transactionBacked
      ? economy.state === "flowing" && glowing && pixelsOk
      : capacityOk && glowing && pixelsOk);

  const bottleneck = transactionBacked
    ? flowing
      ? "none"
      : !coverageMet
        ? "emitters"
        : "throughput"
    : classifyDemandBottleneck({
        profile,
        capacity,
        facts,
        flowingPixels: pixelsOk,
      });

  return {
    grid,
    demandResolution: profile.resolution,
    cells,
    emitterCount: sorted.length,
    litCount,
    socketsNeeded,
    coverage,
    coverageMet,
    measuredPixelHz,
    throughputVerified,
    flowing,
    capacity,
    capacityNeed: profile.capacityNeed,
    capacityOk,
    acceptedTransactions: economy.acceptedTransactions,
    backpressuredTransactions: economy.backpressuredTransactions,
    transactionCausalIds: economy.causalIds,
    economy,
    bottleneck,
  };
}
