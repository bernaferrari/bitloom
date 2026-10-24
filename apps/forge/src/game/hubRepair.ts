import { partGeom } from "../model/library";
import type { Circuit, Part, Project, Wire } from "../model/types";

/**
 * Workshop repair. A returning player's lanes can be wired for an older order: the supply now
 * sends 4-bit numbers into gates built for 1-bit signals, so every lane shows red "4 → 1" pills
 * and nothing is delivered. These helpers find those wires and fix them in one undoable edit.
 * They never touch a lane that still fits, and never remove the hub's own terminals.
 */

export interface WidthIssue {
  wire: string;
  /** The lane whose supply or delivery this wire is connected to, or null for loose experiments. */
  lane: number | null;
  /** Bits the source sends and the bits the input expects. */
  from: number;
  to: number;
}

export interface WidthReport {
  issues: WidthIssue[];
  /** Lanes with at least one wire that does not fit, in order. */
  lanes: number[];
  /** The most common mismatch, e.g. 4 → 1, for one plain sentence. */
  typical: { from: number; to: number } | null;
}

const EMPTY: WidthReport = { issues: [], lanes: [], typical: null };

export const laneOfTerminal = (id: string) => {
  const match = /^hub_[io](\d+)_/.exec(id);
  return match ? Number(match[1]) : null;
};

function pinWidth(part: Part | undefined, pin: string, project: Project) {
  if (!part) return null;
  try {
    return partGeom(part, project).pins.find((spec) => spec.id === pin)?.width ?? null;
  } catch {
    return null;
  }
}

/**
 * Parts reachable from one lane's terminals through wires, without passing through any hub part.
 * Undirected, so a half-wired lane (inputs only) still owns its parts.
 */
export function laneParts(circuit: Circuit, lane: number) {
  const adj = new Map<string, string[]>();
  const link = (a: string, b: string) => {
    const list = adj.get(a);
    if (list) list.push(b);
    else adj.set(a, [b]);
  };
  for (const wire of circuit.wires) {
    link(wire.from.part, wire.to.part);
    link(wire.to.part, wire.from.part);
  }
  const seen = new Set<string>();
  const stack = circuit.parts
    .filter((part) => laneOfTerminal(part.id) === lane)
    .flatMap((part) => adj.get(part.id) ?? []);
  while (stack.length) {
    const id = stack.pop()!;
    if (seen.has(id) || id.startsWith("hub_")) continue;
    seen.add(id);
    stack.push(...(adj.get(id) ?? []));
  }
  return seen;
}

/** Wires whose two ends carry a different number of bits, grouped by the lane they belong to. */
export function workshopWidthIssues(project: Project, laneCount: number): WidthReport {
  const circuit = project.circuits[project.main];
  if (!circuit) return EMPTY;
  const parts = new Map(circuit.parts.map((part) => [part.id, part]));
  const owner = new Map<string, number>();
  for (let lane = 0; lane < laneCount; lane++)
    for (const id of laneParts(circuit, lane)) if (!owner.has(id)) owner.set(id, lane);
  const issues: WidthIssue[] = [];
  for (const wire of circuit.wires) {
    const from = pinWidth(parts.get(wire.from.part), wire.from.pin, project);
    const to = pinWidth(parts.get(wire.to.part), wire.to.pin, project);
    if (from === null || to === null || from === to) continue;
    const lane =
      laneOfTerminal(wire.from.part) ??
      laneOfTerminal(wire.to.part) ??
      owner.get(wire.from.part) ??
      owner.get(wire.to.part) ??
      null;
    issues.push({ wire: wire.id, lane: lane !== null && lane < laneCount ? lane : null, from, to });
  }
  if (!issues.length) return EMPTY;
  const lanes = [...new Set(issues.flatMap((issue) => (issue.lane === null ? [] : [issue.lane])))].sort(
    (a, b) => a - b,
  );
  const counts = new Map<string, number>();
  for (const issue of issues) {
    const key = `${issue.from}>${issue.to}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const [top] = [...counts].sort((a, b) => b[1] - a[1])[0]!;
  const [from, to] = top.split(">").map(Number) as [number, number];
  return { issues, lanes, typical: { from, to } };
}

/** Remove only the wires that do not fit. Parts stay where they are, with loose plugs to rewire. */
export function removeWidthIssues(circuit: Circuit, report: WidthReport): Circuit {
  if (!report.issues.length) return circuit;
  const gone = new Set(report.issues.map((issue) => issue.wire));
  return { ...circuit, wires: circuit.wires.filter((wire) => !gone.has(wire.id)) };
}

/**
 * Clear lanes back to their bare supply and delivery: their wires go, and so do the parts that only
 * served them. A part that also feeds a lane being kept is never removed. Locked parts stay.
 */
export function clearWorkshopLanes(circuit: Circuit, lanes: readonly number[], laneCount: number): Circuit {
  if (!lanes.length) return circuit;
  const clearing = new Set(lanes);
  const kept = new Set<string>();
  for (let lane = 0; lane < laneCount; lane++)
    if (!clearing.has(lane)) for (const id of laneParts(circuit, lane)) kept.add(id);
  const gone = new Set<string>();
  for (const lane of lanes)
    for (const id of laneParts(circuit, lane)) if (!kept.has(id)) gone.add(id);
  for (const part of circuit.parts) if (part.locked) gone.delete(part.id);
  const touchesClearedLane = (wire: Wire) =>
    clearing.has(laneOfTerminal(wire.from.part) ?? -1) || clearing.has(laneOfTerminal(wire.to.part) ?? -1);
  return {
    ...circuit,
    parts: circuit.parts.filter((part) => !gone.has(part.id)),
    wires: circuit.wires.filter(
      (wire) => !gone.has(wire.from.part) && !gone.has(wire.to.part) && !touchesClearedLane(wire),
    ),
  };
}
