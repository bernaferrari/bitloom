import { LIBRARY } from "../model/library";
import type { Circuit, Part, Project } from "../model/types";
import { Engine } from "../sim/engine";
import { getProgress } from "../state/storage";
import type { Level, LevelIO } from "./levels";
import { LEVELS, SCREEN_ID } from "./levels";
export { SCREEN_ID };
import { runSpec, type CpuRun } from "../cpu8/harness";

export interface CaseResult {
  inputs: Record<string, number>;
  expected: Record<string, number>;
  got: Record<string, number | "X">;
  pass: boolean;
}

export interface RunResult {
  cases: CaseResult[];
  pass: boolean;
  gates: number;
  /** Longest combinational path, in gate delays (the clock period of a pipelined circuit). */
  critical: number;
  /** The circuit never settled (a loop that keeps flipping). */
  oscillating: boolean;
  /** CPU levels: one harness run per program and input queue (a case per run). */
  cpu?: CpuRun[];
}

export interface RunOptions {
  /** CPU levels: stop at the first failing program (live checking while you build). */
  fast?: boolean;
}


const ioId = (label: string) => `io_${label}`;

function findIO(c: Circuit, label: string, dir: "input" | "output"): Part | undefined {
  return c.parts.find((p) => p.label === label && LIBRARY[p.kind]?.boundary === dir);
}

function read(e: Engine, part: Part | undefined, bits: number): number | "X" {
  if (!part) return "X";
  const net = e.netAt(part.id, "i", "in");
  const { v, u } = e.value(net, bits);
  return u ? "X" : v;
}

export function combos(ios: LevelIO[]): number[][] {
  const total = ios.reduce((s, x) => s + (x.bits ?? 1), 0);
  const rows: number[][] = [];
  const decode = (n: number) => {
    const row: number[] = [];
    let shift = total;
    for (const io of ios) {
      const w = io.bits ?? 1;
      shift -= w;
      row.push((n >> shift) & ((1 << w) - 1));
    }
    return row;
  };
  if (total <= 9) {
    for (let n = 0; n < 1 << total; n++) rows.push(decode(n));
  } else {
    // Edge cases plus a deterministic spread.
    const seen = new Set<number>();
    const max = 1 << total;
    const picks = [0, max - 1, 1, max >> 1];
    let seed = 12345;
    while (picks.length < 48) {
      // the low bits of this generator repeat quickly, so take the high ones
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      picks.push(Math.floor((seed / 0x80000000) * max));
    }
    for (const n of picks) if (!seen.has(n)) {
      seen.add(n);
      rows.push(decode(n));
    }
  }
  return rows;
}

export function runLevel(level: Level, project: Project, opts: RunOptions = {}): RunResult {
  const e = new Engine();
  e.compile(project, project.main);
  if (level.cpu) {
    const runs = runSpec(project, level.cpu, { fast: opts.fast });
    const total = level.cpu.programs.reduce((n, p) => n + Math.max(1, p.tests.length), 0);
    const cases: CaseResult[] = Array.from({ length: total }, (_, i) => ({ inputs: {}, expected: {}, got: {}, pass: !!runs[i]?.pass }));
    const oscillating = e.oscillating || runs.some((r) => r.failure?.message.includes("never settles"));
    const st = e.stats();
    return { cases, pass: runs.length === total && runs.every((r) => r.pass), gates: st.gates, critical: st.critical, oscillating, cpu: runs };
  }
  if (level.frame) return runFrame(level, e, project.circuits[project.main]!);
  const main = project.circuits[project.main]!;
  const cases: CaseResult[] = [];
  const inPart = (l: string) => findIO(main, l, "input");
  const outPart = (l: string) => findIO(main, l, "output");

  let oscillated = false;
  const check = (inputs: Record<string, number>, expected: Record<string, number>) => {
    if (e.oscillating) oscillated = true;
    const got: Record<string, number | "X"> = {};
    let pass = true;
    for (const [label, want] of Object.entries(expected)) {
      const io = level.outputs.find((o) => o.label === label);
      const value = read(e, outPart(label), io?.bits ?? 1);
      got[label] = value;
      if (value !== want) pass = false;
    }
    cases.push({ inputs, expected, got, pass });
  };

  if (level.fn) {
    for (const row of level.cases ?? combos(level.inputs)) {
      const inputs: Record<string, number> = {};
      level.inputs.forEach((io, i) => {
        inputs[io.label] = row[i]!;
        const p = inPart(io.label);
        if (p) e.setInput(p.id, row[i]!);
      });
      const out = level.fn(row);
      const expected: Record<string, number> = {};
      level.outputs.forEach((o, i) => (expected[o.label] = out[i]!));
      check(inputs, expected);
    }
  } else if (level.steps) {
    const state: Record<string, number> = Object.fromEntries(level.inputs.map((i) => [i.label, 0]));
    for (const io of level.inputs) {
      const p = inPart(io.label);
      if (p) e.setInput(p.id, 0);
    }
    for (const step of level.steps) {
      for (const [label, v] of Object.entries(step.set ?? {})) {
        state[label] = v;
        const p = inPart(label);
        if (p) e.setInput(p.id, v);
      }
      if (step.expect) check({ ...state }, step.expect);
    }
  }
  oscillated ||= e.oscillating;
  const pass = cases.length > 0 && cases.every((c) => c.pass) && !oscillated;
  const st = e.stats();
  return { cases, pass, gates: st.gates, critical: st.critical, oscillating: oscillated };
}

/** The framebuffer of the level's Screen, if the engine has one. */
export function screenPixels(e: Engine): Uint8Array | null {
  const fb = e.nodeByKey.get(SCREEN_ID)?.state.fb;
  return fb instanceof Uint8Array ? fb : null;
}

/**
 * Frame levels: clock the circuit `cycles` times (CLK is a level input), then compare every
 * pixel of the Screen with the target image. Order doesn't matter, only the finished frame:
 * one case per pixel.
 */
function runFrame(level: Level, e: Engine, main: Circuit): RunResult {
  const spec = level.frame!;
  const clk = main.parts.find((p) => p.label === "CLK" && LIBRARY[p.kind]?.boundary === "input");
  let oscillating = e.oscillating;
  if (clk) {
    e.setInput(clk.id, 0);
    for (let i = 0; i < spec.cycles; i++) {
      e.setInput(clk.id, 1);
      e.setInput(clk.id, 0);
      if (e.oscillating) {
        oscillating = true;
        break;
      }
    }
  }
  const fb = screenPixels(e);
  const cases: CaseResult[] = spec.image.map((want, i) => {
    const got = fb ? fb[i] ?? 0 : ("X" as const);
    return { inputs: { X: i % spec.size, Y: Math.floor(i / spec.size) }, expected: { C: want }, got: { C: got }, pass: got === want };
  });
  const st = e.stats();
  return { cases, pass: !!clk && !!fb && cases.every((c) => c.pass) && !oscillating, gates: st.gates, critical: st.critical, oscillating };
}

/* ---------- Building level projects ---------- */

export function chipIdFor(levelId: string) {
  return `lvl_${levelId}`;
}

export interface LevelLayout {
  /**
   * Grid cells between the inputs' pins and the outputs' pins. A phone gets a narrower board (just room
   * for the reference circuit), so Fit can zoom in and switches stay finger-sized. Checking only reads
   * pins by label, so a layout never changes the puzzle.
   */
  gap?: number;
}

export function buildLevelProject(level: Level, layout: LevelLayout = {}): Project {
  const mainId = "c_main";
  const parts: Part[] = [];
  const rows = Math.max(level.inputs.length, level.outputs.length);
  const span = Math.max(6, rows * 5);
  // First reuse lesson fits a five-cell NAND, an eight-cell earned NOT
  // and three four-cell runs for visibly separate, individually grabbable pins.
  const requested = layout.gap === undefined ? null : Math.max(6, Math.round(layout.gap));
  const gap = level.id === "and" ? Math.max(5 + 8 + 3 * 4, requested ?? 0) : requested;
  const inputX = gap === null ? -14 : -Math.ceil(gap / 2) - 4;
  const outputX = gap === null ? 12 : Math.floor(gap / 2);
  level.inputs.forEach((io, i) => {
    parts.push({
      id: ioId(io.label),
      kind: (io.bits ?? 1) > 1 ? "number" : "switch",
      x: inputX,
      y: Math.round(-span / 2 + (span / (level.inputs.length + 1)) * (i + 1)) - 1,
      rot: 0,
      props: (io.bits ?? 1) > 1 ? { bits: io.bits! } : {},
      label: io.label,
      locked: true,
    });
  });
  level.outputs.forEach((io, i) => {
    parts.push({
      id: ioId(io.label),
      kind: (io.bits ?? 1) > 1 ? "probe" : "led",
      x: outputX,
      y: Math.round(-span / 2 + (span / (level.outputs.length + 1)) * (i + 1)) - 1,
      rot: 0,
      props: (io.bits ?? 1) > 1 ? { bits: io.bits! } : {},
      label: io.label,
      locked: true,
    });
  });
  if (level.frame) {
    const res = Math.round(Math.log2(level.frame.size));
    parts.push({ id: SCREEN_ID, kind: "screen", x: outputX, y: -Math.round(span / 2) - 2, rot: 0, props: { res, color: level.frame.bits > 1 ? "rgb" : "mono" }, label: "SCREEN", locked: true });
  }
  const main: Circuit = { id: mainId, name: level.title.en, parts, wires: [], notes: [] };
  const circuits: Record<string, Circuit> = { [mainId]: main };
  Object.assign(circuits, solvedChips(level.chips));
  return {
    id: `p_level_${level.id}`,
    name: level.title.en,
    main: mainId,
    circuits,
    levelId: level.id,
    updatedAt: Date.now(),
  };
}

/**
 * Levels that grow your earlier work (the CPU datapath) start from your solution to `level.carry`:
 * its parts and wires come along, the pins are the new level's.
 */
export function carryOver(level: Level, fresh: Project): Project {
  const pr = level.carry ? getProgress()[level.carry] : undefined;
  const sol = pr?.circuits[pr.main];
  if (!pr || !sol) return fresh;
  const main = fresh.circuits[fresh.main]!;
  const pins = new Map(main.parts.map((p) => [p.id, p]));
  const parts = [...main.parts, ...sol.parts.filter((p) => !LIBRARY[p.kind]?.boundary && !pins.has(p.id))];
  const ids = new Set(parts.map((p) => p.id));
  const wires = sol.wires.filter((w) => ids.has(w.from.part) && ids.has(w.to.part));
  const circuits: Record<string, Circuit> = { ...fresh.circuits };
  for (const [id, c] of Object.entries(pr.circuits)) if (id !== pr.main && !circuits[id]) circuits[id] = c;
  circuits[fresh.main] = { ...main, parts, wires, notes: sol.notes ?? [] };
  return { ...fresh, circuits };
}

/** Chips earned by solving campaign levels (each level's solution becomes a reusable chip). */
export function solvedChips(levelIds: string[] = LEVELS.map((l) => l.id)): Record<string, Circuit> {
  const circuits: Record<string, Circuit> = {};
  const progress = getProgress();
  for (const dep of levelIds) {
    const pr = progress[dep];
    const lv = LEVELS.find((l) => l.id === dep);
    // A solved entry without its solution (an old or damaged save) still counts, but has no chip to lend.
    const sol = pr?.circuits[pr.main];
    if (!pr || !lv?.unlock || !sol) continue;
    for (const [cid, c] of Object.entries(pr.circuits)) {
      if (cid === pr.main) continue;
      if (!circuits[cid]) circuits[cid] = c;
    }
    circuits[chipIdFor(dep)] = {
      ...sol,
      id: chipIdFor(dep),
      name: lv.unlock.name,
      glyph: lv.unlock.glyph,
      color: lv.unlock.color,
      isChip: true,
      parts: sol.parts.map((p) => ({ ...p, locked: false })),
    };
  }
  return circuits;
}

export function isUnlocked(index: number) {
  if (index === 0) return true;
  const progress = getProgress();
  const prev = LEVELS[index - 1];
  const level = LEVELS[index];
  // anything you've solved stays open, even if a new warm-up level was added before it
  if (level && progress[level.id]) return true;
  // Chapter openers that need no earlier chips are always open, so you can jump ahead.
  if (level && prev && level.chapter !== prev.chapter && level.chips.length === 0) return true;
  return !!prev && !!progress[prev.id];
}
