/**
 * Spore / Parabox scale ladder — continuous growth from CMOS to machines.
 * UI may show one rung; the model always knows the whole stack.
 */

export type ScaleRungId =
  | "device"
  | "gate"
  | "block"
  | "core"
  | "soc"
  | "accelerator"
  | "machine"
  | "cluster";

export type EfficiencyCurrency =
  | "fet_area"
  | "gate_area_delay"
  | "block_budget"
  | "cpi_ipc"
  | "bandwidth_latency"
  | "throughput_occupancy"
  | "miss_interconnect"
  | "joule_per_op";

export type ScaleRung = {
  id: ScaleRungId;
  /** 0 = CMOS atom … higher = civilization */
  order: number;
  title: string;
  fantasy: string;
  efficiency: EfficiencyCurrency;
  efficiencyLabel: string;
  /** Product surfaces that already touch this rung */
  codeAnchors: string[];
  /** How complete this rung is in the shipping product */
  maturity: "playable" | "partial" | "stub" | "future";
};

export const SCALE_LADDER: readonly ScaleRung[] = [
  {
    id: "device",
    order: 0,
    title: "Device",
    fantasy: "Law: open the FET — CMOS is the inner world of a gate on Living Device.",
    efficiency: "fet_area",
    efficiencyLabel: "FETs · static legality · τ cell",
    codeAnchors: ["implementationDepth.ts", "CmosNetworkCanvas", "voltageSandbox.ts"],
    maturity: "playable",
  },
  {
    id: "gate",
    order: 1,
    title: "Gate",
    fantasy: "Law: boolean fabric — wires, truth, instruments on Living Device lamps.",
    efficiency: "gate_area_delay",
    efficiencyLabel: "Gates · area · critical path",
    codeAnchors: ["foundryCurriculum.ts", "missions.ts", "elaboratePlace.ts", "minispec.ts"],
    maturity: "playable",
  },
  {
    id: "block",
    order: 2,
    title: "Block",
    fantasy: "Law: ALU slices, FSMs, code blocks, memory tiles on Living Device hierarchy.",
    efficiency: "block_budget",
    efficiencyLabel: "Module budget · timing closure lite",
    codeAnchors: ["ownership.ts", "cpuFactories.ts", "C-CODE"],
    maturity: "partial",
  },
  {
    id: "core",
    order: 3,
    title: "Core",
    fantasy: "Law: a living CPU — single-cycle then pipeline, multi-ISA paths on Living Device.",
    efficiency: "cpi_ipc",
    efficiencyLabel: "CPI · hazards · IPC proxy",
    codeAnchors: ["isaLab.ts", "cpuFactoriesMulti.ts", "campaignPaths.ts", "researchTree.ts"],
    maturity: "partial",
  },
  {
    id: "soc",
    order: 4,
    title: "SoC",
    fantasy: "Law: pocket computer — bus, MMIO, display, timers you own on Living Device.",
    efficiency: "bandwidth_latency",
    efficiencyLabel: "Bandwidth · latency · ownership",
    codeAnchors: ["ownership.ts POCKET_MODULES", "researchTreeMulti.ts"],
    maturity: "partial",
  },
  {
    id: "accelerator",
    order: 5,
    title: "Accelerator",
    fantasy: "Law: GPU/SIMD slices — throughput as the score on Living Device fabric.",
    efficiency: "throughput_occupancy",
    efficiencyLabel: "Throughput · occupancy",
    codeAnchors: [],
    maturity: "future",
  },
  {
    id: "machine",
    order: 6,
    title: "Machine",
    fantasy: "Law: multi-core + cache hierarchy as a composed organism on Living Device.",
    efficiency: "miss_interconnect",
    efficiencyLabel: "Miss rate · interconnect",
    codeAnchors: ["ownership.ts cache module"],
    maturity: "stub",
  },
  {
    id: "cluster",
    order: 7,
    title: "Cluster",
    fantasy: "Law: racks and supercomputers — composition + joules, honest Living Device boxes.",
    efficiency: "joule_per_op",
    efficiencyLabel: "Joule/op · network diameter",
    codeAnchors: [],
    maturity: "future",
  },
] as const;

export function rungById(id: ScaleRungId | string | undefined): ScaleRung | undefined {
  return SCALE_LADDER.find((r) => r.id === id);
}

export function orderedRungs(): ScaleRung[] {
  return [...SCALE_LADDER].sort((a, b) => a.order - b.order);
}

/** Best-effort: where the player is from campaign progress. */
export function inferScaleRung(input: {
  completedMissionIds?: string[];
  researchedIds?: string[];
  pathId?: string | null;
}): ScaleRung {
  const done = new Set(input.completedMissionIds ?? []);
  const res = new Set(input.researchedIds ?? []);
  const path = input.pathId ?? "";

  if (
    res.has("pipeline") ||
    res.has("riscv-pipe") ||
    res.has("arm-pipe") ||
    path.includes("riscv") ||
    path.includes("arm") ||
    path.includes("x86")
  ) {
    return rungById("core")!;
  }
  if (done.has("sf.gate1-boss") || done.has("sf.half-add") || done.has("sf.code-and")) {
    return rungById("block")!;
  }
  if (done.has("sf.cmos-inv") || done.has("sf.cmos-nand")) {
    // still mostly gate-scale with device dives
    return rungById("gate")!;
  }
  if (done.has("sf.blink") || done.size > 0) {
    return rungById("gate")!;
  }
  return rungById("device")!;
}

export function nextRung(id: ScaleRungId): ScaleRung | undefined {
  const cur = rungById(id);
  if (!cur) return undefined;
  return SCALE_LADDER.find((r) => r.order === cur.order + 1);
}

export function scaleProgressLabel(r: ScaleRung): string {
  return `${r.order} · ${r.title}`;
}
