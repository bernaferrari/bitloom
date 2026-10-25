import { LIBRARY } from "../model/library";
import type { Circuit, Part, Project } from "../model/types";
import { formatArea, partArea } from "../sim/area";
import { formatPs, ownDelayTau, TAU_PS, type TimingRole } from "../sim/timing";
import { chipMetrics } from "../state/chipLoop";

/** Transistors in a two-input NAND: the industry's "gate equivalent" (GE). */
const GE_TRANSISTORS = 4;

export interface PartCost {
  /** Logic gates as scored (gates and chips), or gate equivalents for blocks and memory. */
  gates: number;
  /** True when `gates` is a gate-equivalent estimate rather than a count of placed gates. */
  equivalent: boolean;
  ps: number;
  um2: number;
  role: TimingRole | "io" | "wiring";
}

/**
 * What one fresh copy of a part costs, in the same models as the hover card, the Timing view and the
 * cost readout (logical effort for time, 0.15 µm² per transistor for area). Fan-out of one.
 */
export function partCost(kind: string, project: Project, chip?: Circuit): PartCost {
  if (chip) {
    const metrics = chipMetrics(chip, project);
    return { gates: metrics.gates, equivalent: false, ps: metrics.ps, um2: metrics.um2, role: "chip" };
  }
  const def = LIBRARY[kind];
  if (!def) return { gates: 0, equivalent: false, ps: 0, um2: 0, role: "free" };
  const part: Part = { id: "catalog", kind, x: 0, y: 0, rot: 0, props: { ...def.defaults } };
  const { tau, role } = ownDelayTau(part, 1, project);
  const um2 = partArea(part, project);
  const ps = tau * TAU_PS;
  if (def.isGate) {
    const gates = kind === "not" || kind === "buf" ? 1 : Math.max(1, Number(def.defaults.inputs ?? 2) - 1);
    return { gates, equivalent: false, ps, um2, role };
  }
  if (role === "free") return { gates: 0, equivalent: false, ps: 0, um2: 0, role: def.category === "io" ? "io" : "wiring" };
  return { gates: Math.max(1, Math.round(def.transistors(part.props) / GE_TRANSISTORS)), equivalent: true, ps, um2, role };
}

export interface CostWords {
  gate: string;
  gates: string;
  io: string;
  wiring: string;
  clockToQ: string;
}

/** "1 gate · 16 ps · 0.9 µm²", "≈28 gates · 75 ps · 17 µm²", "Off-chip". Mono, precise, short. */
export function partCostText(cost: PartCost, words: CostWords): string {
  if (cost.role === "io") return words.io;
  if (cost.role === "wiring") return words.wiring;
  const gates = `${cost.equivalent ? "≈" : ""}${cost.gates} ${cost.gates === 1 ? words.gate : words.gates}`;
  const time = cost.ps > 0 ? `${formatPs(cost.ps)}${cost.role === "memory" ? ` ${words.clockToQ}` : ""}` : "0 ps";
  return `${gates} · ${time} · ${formatArea(cost.um2)}`;
}
