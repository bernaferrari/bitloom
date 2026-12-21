import { LIBRARY, propsOf } from "../model/library";
import type { Part, Project } from "../model/types";
import { Engine } from "./engine";

type Machine = { memory: Part[]; input?: Part; lights: Part[] };
type Edge = { next: number | null; lights: (0 | 1 | "X")[] };
type Row = { state: number; path: number[]; edges: Edge[] };
export type StateTable = Machine & { rows: Row[]; noReturn: number[] };

const storage = new Set(["reg", "dff", "counter"]);

// The register word must identify the entire state at each rising edge. Exclude
// gated clocks, async clears and combinational feedback (implicit memory).
export function synchronousMachine(project: Project): Machine | null {
  const c = project.circuits[project.main];
  if (!c || c.parts.length > 160 || c.wires.length > 512) return null;
  const memory = c.parts.filter((p) => storage.has(p.kind));
  if (!memory.length || memory.reduce((sum, p) => sum + Number(propsOf(p).bits ?? 1), 0) > 5)
    return null;
  const switches = c.parts.filter((p) => p.kind === "switch");
  const clocks = c.parts.filter((p) => p.kind === "clock");
  if (switches.length > 1 || clocks.length !== 1) return null;
  const clock = clocks[0]!.id;
  const lights = c.parts.filter((p) => p.kind === "led");
  if (
    lights.length > 8 ||
    c.parts.some(
      (p) =>
        !LIBRARY[p.kind] ||
        ["chip", "ram", "screen", "number", "button", "tag-send", "tag-recv"].includes(p.kind),
    )
  )
    return null;
  const drivers = new Map<string, string[]>();
  const wired = new Set<string>();
  for (const w of c.wires) {
    if (w.to.pin === "clr" || (w.from.part === clock) !== (w.to.pin === "clk")) return null;
    const dest = w.to.part + ":" + w.to.pin;
    if (wired.has(dest)) return null;
    wired.add(dest);
    const incoming = drivers.get(w.to.part) ?? [];
    incoming.push(w.from.part);
    drivers.set(w.to.part, incoming);
  }
  if (memory.some((p) => !wired.has(p.id + ":clk"))) return null;
  const visited = new Set(memory.map((p) => p.id)),
    stack = new Set<string>();
  const acyclic = (id: string): boolean => {
    if (visited.has(id)) return true;
    if (stack.has(id)) return false;
    stack.add(id);
    if (!(drivers.get(id) ?? []).every(acyclic)) return false;
    stack.delete(id);
    visited.add(id);
    return true;
  };
  if (!c.parts.every((p) => acyclic(p.id))) return null;
  return { memory, input: switches[0], lights };
}

export function stateNumber(sim: Engine, machine: Machine) {
  let number = 0;
  for (const p of machine.memory) {
    const width = Number(propsOf(p).bits ?? 1);
    const q = sim.value(sim.netAt(p.id, "q", "out"), width);
    if (q.u || sim.oscillating) return null;
    number = (number << width) | q.v;
  }
  return number;
}

// Reset and replay real clock edges, leaving the machine settled at clock low.
// No private register writes or snapshots of the user's running circuit.
export function replayPath(sim: Engine, machine: Machine, path: number[], input: number) {
  sim.reset();
  for (const bit of path) {
    if (machine.input) sim.setInput(machine.input.id, bit);
    sim.tick();
    sim.tick();
  }
  if (machine.input) sim.setInput(machine.input.id, input);
}

/** Discover all reachable states with shortest paths in a separate engine. */
export function exploreStates(project: Project): StateTable | null {
  const machine = synchronousMachine(project);
  if (!machine) return null;
  const sim = new Engine();
  sim.compile(project, project.main);
  const initial = stateNumber(sim, machine);
  if (initial === null) return null;
  const paths = new Map<number, number[]>([[initial, []]]);
  const rows: Row[] = [];
  for (const [state, path] of paths) {
    const edges: Edge[] = [];
    for (const bit of machine.input ? [0, 1] : [0]) {
      replayPath(sim, machine, path, bit);
      if (stateNumber(sim, machine) !== state) return null;
      const lights = machine.lights.map((p) => {
        const v = sim.value(sim.netAt(p.id, "i", "in"), 1);
        return v.u ? "X" : v.v ? 1 : 0;
      });
      sim.tick();
      const next = stateNumber(sim, machine);
      edges.push({ next, lights });
      if (next !== null && !paths.has(next)) paths.set(next, [...path, bit]);
    }
    rows.push({ state, path, edges });
  }
  rows.sort((a, b) => a.state - b.state);
  // A hold is fine if another choice still leads home. Unknown destinations
  // must not be classified as proven traps.
  const returns = new Set([initial]);
  for (let i = 0; i < rows.length; i++) {
    for (const row of rows)
      if (row.edges.some((e) => e.next === null || returns.has(e.next))) returns.add(row.state);
  }
  return {
    ...machine,
    rows,
    noReturn: rows.filter((r) => !returns.has(r.state)).map((r) => r.state),
  };
}
