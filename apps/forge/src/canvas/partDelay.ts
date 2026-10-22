import { LIBRARY } from "../model/library";
import type { Circuit, Part, Project } from "../model/types";

/**
 * A part's time cost in gate steps, counted like the engine's critical path (Engine.stats):
 * a gate is one step, a combinational block two, wiring nothing. Memory (registers, RAM…) is null:
 * it changes on a clock tick, not after a delay. A chip costs the longest path inside it.
 */
export function partDelay(part: Part, project: Project): number | null {
  if (part.kind === "chip") {
    const inner = project.circuits[String(part.props.circuit)];
    return inner ? circuitDelay(inner, project, new Set()) : 0;
  }
  return kindDelay(part.kind);
}

function kindDelay(kind: string): number | null {
  const def = LIBRARY[kind];
  if (!def) return 0;
  if (def.isGate) return 1;
  if (def.category === "memory") return null;
  if (def.category === "wiring" || def.category === "io" || def.boundary) return 0;
  return 2;
}

const cache = new WeakMap<Circuit, number>();

function circuitDelay(circuit: Circuit, project: Project, visiting: Set<string>): number {
  const hit = cache.get(circuit);
  if (hit !== undefined) return hit;
  if (visiting.has(circuit.id) || visiting.size > 16) return 0;
  visiting.add(circuit.id);
  const own = new Map<string, number>();
  for (const part of circuit.parts) {
    if (part.kind === "chip") {
      const inner = project.circuits[String(part.props.circuit)];
      own.set(part.id, inner ? circuitDelay(inner, project, visiting) : 0);
    } else own.set(part.id, kindDelay(part.kind) ?? -1);
  }
  const drivers = new Map<string, string[]>();
  for (const w of circuit.wires) {
    const list = drivers.get(w.to.part);
    if (list) list.push(w.from.part);
    else drivers.set(w.to.part, [w.from.part]);
  }
  const depth = new Map<string, number>();
  const stack = new Set<string>();
  const visit = (id: string): number => {
    const known = depth.get(id);
    if (known !== undefined) return known;
    const cost = own.get(id) ?? 0;
    // Memory starts a new path; a loop is cut where it closes.
    if (cost < 0 || stack.has(id)) return 0;
    stack.add(id);
    let before = 0;
    for (const from of drivers.get(id) ?? []) before = Math.max(before, visit(from));
    stack.delete(id);
    const total = before + cost;
    depth.set(id, total);
    return total;
  };
  let longest = 0;
  for (const part of circuit.parts) longest = Math.max(longest, visit(part.id));
  visiting.delete(circuit.id);
  cache.set(circuit, longest);
  return longest;
}

/** Logic gates inside a circuit, counted like Engine.stats (an n-input gate is n − 1 two-input gates). */
export function circuitGates(circuit: Circuit, project: Project, visiting = new Set<string>()): number {
  const hit = gateCache.get(circuit);
  if (hit !== undefined) return hit;
  if (visiting.has(circuit.id) || visiting.size > 16) return 0;
  visiting.add(circuit.id);
  let n = 0;
  for (const part of circuit.parts) {
    if (part.kind === "chip") {
      const inner = project.circuits[String(part.props.circuit)];
      if (inner) n += circuitGates(inner, project, visiting);
    } else if (LIBRARY[part.kind]?.isGate) n += part.kind === "not" || part.kind === "buf" ? 1 : Math.max(1, Number(part.props.inputs ?? 2) - 1);
  }
  visiting.delete(circuit.id);
  gateCache.set(circuit, n);
  return n;
}
const gateCache = new WeakMap<Circuit, number>();

/**
 * When each part's output settles, in gate steps from the circuit's inputs and memory (the same rule as
 * the critical path). Used by the Timing view; `max` is the slowest part.
 */
export function settleSteps(circuit: Circuit, project: Project): { steps: Map<string, number>; max: number } {
  const own = new Map<string, number>();
  for (const part of circuit.parts) own.set(part.id, partDelay(part, project) ?? -1);
  const drivers = new Map<string, string[]>();
  for (const w of circuit.wires) {
    const list = drivers.get(w.to.part);
    if (list) list.push(w.from.part);
    else drivers.set(w.to.part, [w.from.part]);
  }
  const steps = new Map<string, number>();
  const stack = new Set<string>();
  const visit = (id: string): number => {
    const known = steps.get(id);
    if (known !== undefined) return known;
    if (stack.has(id)) return 0;
    const cost = own.get(id) ?? 0;
    if (cost < 0) {
      steps.set(id, 0);
      return 0;
    }
    stack.add(id);
    let before = 0;
    for (const from of drivers.get(id) ?? []) before = Math.max(before, visit(from));
    stack.delete(id);
    steps.set(id, before + cost);
    return before + cost;
  };
  let max = 0;
  for (const part of circuit.parts) max = Math.max(max, visit(part.id));
  return { steps, max };
}

/** Cool → warm scale for the Timing view (fast parts blue, the slowest path orange-red). */
export function timingColor(t: number) {
  const stops = [
    [0.38, 0.62, 0.93],
    [0.45, 0.78, 0.66],
    [0.98, 0.78, 0.33],
    [0.93, 0.42, 0.24],
  ];
  const k = Math.min(0.9999, Math.max(0, t)) * (stops.length - 1);
  const i = Math.floor(k);
  const f = k - i;
  const [a, b] = [stops[i]!, stops[i + 1]!];
  const c = a.map((v, j) => Math.round((v + (b[j]! - v) * f) * 255));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}
