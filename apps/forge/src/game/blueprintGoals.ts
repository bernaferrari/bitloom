import { LIBRARY, partGeom } from "../model/library";
import type { Circuit, Part, Project, Wire } from "../model/types";
import { Engine } from "../sim/engine";
import { ownDelayTau, TAU_PS } from "../sim/timing";
import { chipMetrics } from "../state/chipLoop";
import { ARC_MAX_STEPS, ARC_START_ADDER, isArcLevel, type ArcId } from "./blueprintArc";
import type { Level } from "./levels";
import type { RunResult } from "./runner";

/*
 * The blueprint arc's goals beyond the truth table: the gates really live in a chip, the adder
 * really is four copies of it, and the improved chip really meets the timing goal. Everything is
 * measured on the player's own circuit, the same way the checker and the Timing view measure it.
 */

const isPin = (part: Part) => !!LIBRARY[part.kind]?.boundary;
/** Chips the player made (level chips are `lvl_*`). */
export const isOwnChip = (circuit: Circuit | undefined): circuit is Circuit => !!circuit?.isChip && !circuit.id.startsWith("lvl_");

/** Copies of each of the player's chips on a board, most-used first. */
export function chipCopies(circuit: Circuit, project: Project): { chip: Circuit; parts: Part[] }[] {
  const by = new Map<string, Part[]>();
  for (const part of circuit.parts) {
    if (part.kind !== "chip") continue;
    const id = String(part.props.circuit);
    if (!isOwnChip(project.circuits[id])) continue;
    by.set(id, [...(by.get(id) ?? []), part]);
  }
  return [...by.entries()]
    .map(([id, parts]) => ({ chip: project.circuits[id]!, parts: [...parts].sort((a, b) => a.y - b.y || a.x - b.x) }))
    .sort((a, b) => b.parts.length - a.parts.length);
}

export interface ArcStatus {
  /** The player's chip this puzzle is about (the most-used one on the board). */
  chip: Circuit | null;
  /** Copies of it on the main board. */
  copies: number;
  /** Gates still loose on the main board, outside any chip. */
  loose: number;
  /** Slowest path through the whole board, in gate delays. */
  steps: number;
  /** Every goal beyond the truth table is met. */
  ok: boolean;
}

export function arcStatus(levelId: ArcId, project: Project, run: Pick<RunResult, "critical">): ArcStatus {
  const main = project.circuits[project.main]!;
  const top = chipCopies(main, project)[0];
  const loose = main.parts.filter((part) => !isPin(part) && part.kind !== "chip").length;
  const copies = top?.parts.length ?? 0;
  const steps = run.critical;
  const ok = levelId === "chipit" ? copies >= 1 && loose === 0 : levelId === "repeat4" ? copies >= 4 : copies >= 4 && steps <= ARC_MAX_STEPS;
  return { chip: top?.chip ?? null, copies, loose, steps, ok };
}

/** A run of an arc puzzle passes only when its chip goals are met too. Other puzzles pass through unchanged. */
export function withArcGoals(level: Level, project: Project, run: RunResult): RunResult {
  if (!isArcLevel(level.id) || !run.pass) return run;
  return arcStatus(level.id, project, run).ok ? run : { ...run, pass: false };
}

/* ---------- Timing on the real, flattened circuit ---------- */

/**
 * The slowest path through a board with every chip opened up, in gate delays and in picoseconds
 * (the logical-effort model of sim/timing.ts, applied gate by gate across chip edges, so a faster
 * carry inside the chip shows up as a faster adder).
 */
export function boardTiming(project: Project, circuitId = project.main): { steps: number; ps: number } {
  const e = new Engine();
  e.compile(project, circuitId);
  const steps = e.stats().critical;
  const producer = new Map<number, number>();
  const readers = new Map<number, number>();
  e.nodes.forEach((n, i) => {
    n.outs.forEach((net) => producer.set(net, i));
    n.ins.forEach((net) => net >= 0 && readers.set(net, (readers.get(net) ?? 0) + 1));
  });
  const ready = new Map<number, number>();
  const busy = new Set<number>();
  const visit = (i: number): number => {
    const known = ready.get(i);
    if (known !== undefined) return known;
    const n = e.nodes[i]!;
    if (busy.has(i) || n.def.category === "memory" || n.def.boundary === "input" || n.part.kind === "clock" || n.part.kind === "const") return 0;
    busy.add(i);
    let before = 0;
    n.ins.forEach((net) => {
      const p = net >= 0 ? producer.get(net) : undefined;
      if (p !== undefined) before = Math.max(before, visit(p));
    });
    busy.delete(i);
    const fanout = Math.max(1, ...Array.from(n.outs, (net) => readers.get(net) ?? 0));
    const own = ownDelayTau({ ...n.part, props: n.props }, fanout, project).tau * TAU_PS;
    const t = before + own;
    ready.set(i, t);
    return t;
  };
  let ps = 0;
  e.nodes.forEach((_, i) => (ps = Math.max(ps, visit(i))));
  return { steps, ps: Math.round(ps) };
}

/** Gates a signal passes from one pin of a chip to another (Cin → Cout), or null when they aren't connected. */
export function pinToPinGates(chip: Circuit, project: Project, from: string, to: string): number | null {
  const e = new Engine();
  e.compile({ ...project, main: chip.id }, chip.id);
  const label = (n: (typeof e.nodes)[number]) => n.part.label?.toLowerCase();
  const start = e.nodes.findIndex((n) => n.def.boundary === "input" && label(n) === from.toLowerCase());
  // A light is not a node of its own: the path ends at whatever drives the net it reads.
  const light = chip.parts.find((p) => LIBRARY[p.kind]?.boundary === "output" && p.label?.toLowerCase() === to.toLowerCase());
  const producer = new Map<number, number>();
  e.nodes.forEach((n, i) => n.outs.forEach((net) => producer.set(net, i)));
  const end = light ? producer.get(e.netAt(light.id, "i", "in")) ?? -1 : -1;
  if (start < 0 || end < 0) return null;
  const memo = new Map<number, number>();
  const busy = new Set<number>();
  const depth = (i: number): number => {
    if (i === start) return 0;
    const known = memo.get(i);
    if (known !== undefined) return known;
    const n = e.nodes[i]!;
    if (busy.has(i) || n.def.category === "memory" || n.def.boundary === "input") return -Infinity;
    busy.add(i);
    let best = -Infinity;
    n.ins.forEach((net) => {
      const p = net >= 0 ? producer.get(net) : undefined;
      if (p !== undefined) best = Math.max(best, depth(p));
    });
    busy.delete(i);
    const d = best + (n.def.isGate ? 1 : n.def.category === "wiring" || n.def.boundary ? 0 : 2);
    memo.set(i, d);
    return d;
  };
  const d = depth(end);
  return Number.isFinite(d) ? d : null;
}

/* ---------- Starting boards ---------- */

const COL = 7;

/** The arc's first full adder as a chip, for a board whose earlier puzzle has no saved solution. */
export function starterChip(project: Project, id = "c_arc_fa"): Circuit {
  const pins: Part[] = [
    { id: "pa", kind: "switch", x: 0, y: 2, rot: 0, props: {}, label: "A" },
    { id: "pb", kind: "switch", x: 0, y: 5, rot: 0, props: {}, label: "B" },
    { id: "pc", kind: "switch", x: 0, y: 8, rot: 0, props: {}, label: "Cin" },
    { id: "ps", kind: "led", x: 30, y: 2, rot: 0, props: {}, label: "S" },
    { id: "pco", kind: "led", x: 30, y: 5, rot: 0, props: {}, label: "Cout" },
  ];
  const ends: Record<string, { part: string; pin: string }> = { "IN:A": { part: "pa", pin: "o" }, "IN:B": { part: "pb", pin: "o" }, "IN:Cin": { part: "pc", pin: "o" }, "OUT:S": { part: "ps", pin: "i" }, "OUT:Cout": { part: "pco", pin: "i" } };
  const gates: Part[] = ARC_START_ADDER.parts.map((p) => ({ id: `g_${p.k}`, kind: p.kind, x: 8 + p.c * COL, y: p.y + 8, rot: 0, props: { ...LIBRARY[p.kind]?.defaults, ...p.props } }));
  const end = (s: string) => ends[s] ?? { part: `g_${s.split(".")[0]}`, pin: s.split(".")[1]! };
  const wires: Wire[] = ARC_START_ADDER.wires.map(([a, b], i) => ({ id: `w_arc_${i}`, from: end(a), to: end(b) }));
  const chip: Circuit = { id, name: "S + Cout", glyph: "S + COUT", color: "#2dd4bf", parts: [...pins, ...gates], wires, notes: [], isChip: true };
  const withChip = { ...project, circuits: { ...project.circuits, [id]: chip } };
  return { ...chip, versions: [{ v: 1, at: Date.now(), ...chipMetrics(chip, withChip) }] };
}

/** Grid row of a labelled pin on a part, or null. */
function pinRow(part: Part, project: Project, label: string) {
  const pin = partGeom(part, project).pins.find((p) => (p.label ?? p.id).toLowerCase() === label.toLowerCase());
  return pin ? part.y + pin.at : null;
}

/**
 * The 4-bit board: four copies stack down the middle (where Repeat puts them), and every switch and
 * light sits level with the pin it feeds, so each wire is one short straight line.
 */
export function alignRipple(project: Project, first: Part): Project {
  const main = project.circuits[project.main]!;
  const g = partGeom(first, project);
  if (first.rot !== 0) return project;
  const step = g.h + 4;
  const copyAt = (i: number): Part => ({ ...first, y: first.y + step * i });
  const placed = new Map<string, { x: number; y: number }>();
  const put = (label: string, row: number | null, side: "in" | "out") => {
    if (row === null) return;
    const pin = main.parts.find((p) => p.label === label && isPin(p));
    if (!pin) return;
    const pg = partGeom(pin, project);
    const at = pg.pins[0]?.at ?? 1;
    placed.set(pin.id, { x: side === "in" ? first.x - 5 - pg.w : first.x + g.w + 5, y: row - at });
  };
  put("Cin", pinRow(copyAt(0), project, "Cin"), "in");
  for (let i = 0; i < 4; i++) {
    const copy = copyAt(i);
    put(`A${i}`, pinRow(copy, project, "A"), "in");
    put(`B${i}`, pinRow(copy, project, "B"), "in");
    put(`S${i}`, pinRow(copy, project, "S"), "out");
  }
  put("Cout", pinRow(copyAt(3), project, "Cout"), "out");
  const parts = main.parts.map((p) => (placed.has(p.id) ? { ...p, ...placed.get(p.id)! } : p));
  return { ...project, circuits: { ...project.circuits, [main.id]: { ...main, parts } } };
}

/**
 * A fresh arc board. The first puzzle starts with the seven-gate adder wired up; the next two
 * start from your earlier answer (carried over), tidied so the copies and pins line up.
 */
export function arcStartBoard(levelId: ArcId, project: Project, place: (project: Project) => { parts: Part[]; wires: Wire[] }): Project {
  const main = project.circuits[project.main]!;
  if (levelId === "chipit") {
    const kit = place(project);
    return { ...project, circuits: { ...project.circuits, [main.id]: { ...main, parts: [...main.parts, ...kit.parts], wires: [...main.wires, ...kit.wires] } } };
  }
  let board = project;
  let copies = chipCopies(main, board)[0]?.parts ?? [];
  if (!copies.length) {
    // No saved earlier answer: start from the arc's own chip.
    const chip = starterChip(board);
    const inst: Part = { id: "n_arc_fa0", kind: "chip", x: -4, y: 0, rot: 0, props: { circuit: chip.id } };
    board = { ...board, circuits: { ...board.circuits, [chip.id]: chip, [main.id]: { ...main, parts: [...main.parts, inst] } } };
    copies = [inst];
  }
  const chipped = board.circuits[board.main]!;
  if (levelId === "repeat4") {
    // One copy at the top of the stack; Repeat makes the other three.
    const [keep] = copies;
    const g = partGeom(keep!, board);
    const top: Part = { ...keep!, x: -Math.round(g.w / 2), y: -2 * (g.h + 4), rot: 0 };
    const drop = new Set(copies.slice(1).map((p) => p.id));
    // The earlier answer's Cout wire would leave from the top copy; on this board Cout comes from the bottom one.
    const lights = new Set(chipped.parts.filter((p) => LIBRARY[p.kind]?.boundary === "output").map((p) => p.id));
    const parts = chipped.parts.filter((p) => !drop.has(p.id)).map((p) => (p.id === keep!.id ? top : p));
    const wires = chipped.wires.filter((w) => !drop.has(w.from.part) && !drop.has(w.to.part) && !lights.has(w.to.part));
    board = { ...board, circuits: { ...board.circuits, [chipped.id]: { ...chipped, parts, wires } } };
    return alignRipple(board, top);
  }
  if (copies.length < 4) return board;
  return alignRipple(board, copies[0]!);
}
