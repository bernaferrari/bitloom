import { LIBRARY } from "../model/library";
import type { Circuit, Part, Project } from "../model/types";
import { tagConnections } from "./wiring";

/*
 * How long things take, the way chip designers estimate it before layout: the method of logical
 * effort (Sutherland, Sproull & Harris). A gate stage costs d = g·h + p, in units of τ:
 *   g — logical effort: how much harder this gate pushes than an inverter (NAND3 = 5/3, XOR2 = 4)
 *   h — electrical effort: the load it drives; with unit-sized gates, roughly how many inputs it feeds
 *   p — parasitic delay: its own internal capacitance (an n-input NAND carries n)
 * AND and OR are not native CMOS gates: they are NAND/NOR followed by an inverter, so they are slower.
 *
 * τ is the process's basic time unit. τ = 3 ps puts a fan-out-of-4 inverter at 15 ps, typical of a
 * 28 nm-class process. Wires are treated as instant: in this logical model wire length is not a cost.
 * These are estimates for comparing designs, not sign-off numbers.
 */

export const TAU_PS = 3;
/** Clock-to-output of a flip-flop and the time its input must be steady before the tick, in τ. */
const CLK_TO_Q = 18;
const SETUP = 6;

/** One gate stage: logical effort × load + parasitic. */
const stage = (g: number, p: number, h: number) => g * h + p;

const n = (value: unknown, fallback: number) => {
  const v = Number(value);
  return Number.isFinite(v) && v > 0 ? v : fallback;
};

export type TimingRole = "gate" | "block" | "memory" | "free" | "chip";

/** A part's own delay in τ for a given fan-out. Memory returns its clock-to-output delay. */
export function ownDelayTau(part: Part, fanout: number, project: Project): { tau: number; role: TimingRole } {
  const h = Math.max(1, fanout);
  const k = part.kind;
  const inputs = n(part.props.inputs, 2);
  switch (k) {
    case "not":
      return { tau: stage(1, 1, h), role: "gate" };
    case "buf":
      return { tau: stage(1, 1, 1) + stage(1, 1, h), role: "gate" };
    case "nand":
      return { tau: stage((inputs + 2) / 3, inputs, h), role: "gate" };
    case "nor":
      return { tau: stage((2 * inputs + 1) / 3, inputs, h), role: "gate" };
    case "and":
      return { tau: stage((inputs + 2) / 3, inputs, 1) + stage(1, 1, h), role: "gate" };
    case "or":
      return { tau: stage((2 * inputs + 1) / 3, inputs, 1) + stage(1, 1, h), role: "gate" };
    case "xor":
    case "xnor": {
      // Wide XORs are built as a tree of two-input XORs.
      const levels = Math.ceil(Math.log2(inputs));
      return { tau: (levels - 1) * stage(4, 4, 1) + stage(4, 4, h), role: "gate" };
    }
    case "mux":
      return { tau: 6 + 2 * n(part.props.sel, 1) + h, role: "block" };
    case "demux":
      return { tau: 5 + 2 * n(part.props.sel, 1) + h, role: "block" };
    case "decoder":
      return { tau: 4 + 2 * n(part.props.sel, 2) + h, role: "block" };
    case "add":
      // A ripple-carry adder: the carry walks through every bit.
      return { tau: 8 + 4 * n(part.props.bits, 4) + h, role: "block" };
    case "cmp":
      return { tau: 8 + 3 * n(part.props.bits, 4) + h, role: "block" };
    case "rom":
      return { tau: 12 + 2 * n(part.props.addr, 3) + h, role: "block" };
    case "chip": {
      const inner = project.circuits[String(part.props.circuit)];
      return { tau: inner ? innerDepthTau(inner, project) : 0, role: "chip" };
    }
  }
  if (LIBRARY[k]?.category === "memory") return { tau: CLK_TO_Q + h, role: "memory" };
  return { tau: 0, role: "free" };
}

export interface PartTiming {
  /** This part's own delay (memory: clock-to-output), in picoseconds. */
  ownPs: number;
  /** When its output is ready, counted from the inputs changing (or the clock ticking). */
  readyPs: number;
  /** The slowest part feeding it: follow `via` back to see what it waits for. */
  via: string | null;
  role: TimingRole;
  fanout: number;
}

export interface CircuitTiming {
  parts: Map<string, PartTiming>;
  /** The latest moment anything settles. */
  slowestPs: number;
  /** The slowest chain, from its first part to the part that settles last. */
  path: string[];
  /** Shortest safe clock period (includes flip-flop setup when the circuit has memory) and the speed it allows. */
  periodPs: number;
  maxHz: number;
}

const timingCache = new WeakMap<Circuit, { project: Project; result: CircuitTiming }>();

/** Every part's delay and ready time. Memory starts a new path at its clock-to-output delay; loops are cut. */
export function circuitTiming(circuit: Circuit, project: Project): CircuitTiming {
  const hit = timingCache.get(circuit);
  if (hit && hit.project.circuits === project.circuits) return hit.result;
  const fanout = new Map<string, number>();
  const drivers = new Map<string, string[]>();
  const tags = tagConnections(circuit);
  // Retain both ends in the highlighted path, but charge the real driver
  // only for downstream input pins. The tunnel itself adds no load.
  for (const [receiver, sender] of tags.links) drivers.set(receiver, [sender]);
  for (const w of circuit.wires) {
    if (!tags.sends.has(w.to.part)) {
      const driver = tags.sources.get(w.from.part)?.part ?? w.from.part;
      fanout.set(driver, (fanout.get(driver) ?? 0) + 1);
    }
    const list = drivers.get(w.to.part);
    if (list) list.push(w.from.part);
    else drivers.set(w.to.part, [w.from.part]);
  }
  const own = new Map<string, { tau: number; role: TimingRole }>();
  for (const part of circuit.parts) own.set(part.id, ownDelayTau(part, fanout.get(part.id) ?? 0, project));

  const parts = new Map<string, PartTiming>();
  // Follow the inputs in postorder without putting the whole path on the
  // JavaScript call stack. A long chain may be stored output-first.
  const active = new Set<string>();
  const pending: string[] = [];
  let hasMemory = false;
  const visit = (id: string): number => {
    pending.push(id);
    while (pending.length) {
      const at = pending[pending.length - 1]!;
      if (parts.has(at)) {
        pending.pop();
        continue;
      }
      const self = own.get(at) ?? { tau: 0, role: "free" as const };
      const inputs = self.role === "memory" ? undefined : drivers.get(at);
      if (inputs && !active.has(at)) {
        active.add(at);
        for (let i = inputs.length - 1; i >= 0; i--) {
          const from = inputs[i]!;
          if (!parts.has(from) && !active.has(from)) pending.push(from);
        }
        continue;
      }
      active.delete(at);
      pending.pop();
      if (self.role === "memory") hasMemory = true;
      let before = 0;
      let via: string | null = null;
      for (const from of inputs ?? []) {
        const t = parts.get(from)?.readyPs ?? 0;
        if (via === null || t > before) {
          before = t;
          via = from;
        }
      }
      const ownPs = self.tau * TAU_PS;
      parts.set(at, { ownPs, readyPs: before + ownPs, via, role: self.role, fanout: fanout.get(at) ?? 0 });
    }
    return parts.get(id)!.readyPs;
  };
  let slowestPs = 0;
  let last: string | null = null;
  for (const part of circuit.parts) {
    const t = visit(part.id);
    // Ties go to the part further down the chain, so the path ends at what you actually look at.
    if (t > slowestPs || (t === slowestPs && t > 0 && last && parts.get(part.id)?.via === last)) {
      slowestPs = t;
      last = part.id;
    }
  }
  const path = last ? pathTo(parts, last) : [];
  const periodPs = slowestPs + (hasMemory ? SETUP * TAU_PS : 0);
  const result = { parts, slowestPs, path, periodPs, maxHz: periodPs > 0 ? 1e12 / periodPs : Infinity };
  timingCache.set(circuit, { project, result });
  return result;
}

/** The chain of parts a part waits for, oldest first, ending with the part itself. */
export function pathTo(parts: Map<string, PartTiming>, id: string): string[] {
  const chain: string[] = [];
  const seen = new Set<string>();
  for (let at: string | null = id; at && !seen.has(at); at = parts.get(at)?.via ?? null) {
    seen.add(at);
    chain.push(at);
  }
  return chain.reverse();
}

/** Chips being measured right now: a chip that (wrongly) contains itself counts as instant there. */
const measuring = new Set<string>();

/** The slowest path through a chip, in τ, so a chip's delay is what is really inside it. */
function innerDepthTau(circuit: Circuit, project: Project): number {
  if (measuring.has(circuit.id) || measuring.size > 16) return 0;
  measuring.add(circuit.id);
  try {
    // circuitTiming also keys its cache on the definitions of nested chips.
    return circuitTiming(circuit, project).slowestPs / TAU_PS;
  } finally {
    measuring.delete(circuit.id);
  }
}

/** "18 ps", "1.2 ns": the unit people expect at that size. */
export function formatPs(ps: number): string {
  if (ps < 1) return "< 1 ps";
  if (ps < 1000) return `${Math.round(ps)} ps`;
  return `${(ps / 1000).toFixed(ps < 10000 ? 2 : 1)} ns`;
}

/** "3.2 GHz", "850 MHz". */
export function formatHz(hz: number): string {
  if (!Number.isFinite(hz)) return "∞";
  if (hz >= 1e9) return `${(hz / 1e9).toFixed(hz >= 1e10 ? 0 : 1)} GHz`;
  if (hz >= 1e6) return `${Math.round(hz / 1e6)} MHz`;
  return `${Math.round(hz / 1e3)} kHz`;
}

/** How far light travels in that time: a real-world sense of how short a picosecond is. */
export function lightDistance(ps: number): string {
  const mm = ps * 0.29979;
  return mm < 10 ? `${mm.toFixed(1)} mm` : mm < 1000 ? `${(mm / 10).toFixed(1)} cm` : `${(mm / 1000).toFixed(2)} m`;
}
