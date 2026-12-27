import { inputRows, usesTime } from "../classroom/gradeCore";
import { bindIO, checkOutputs, driveRow, type Mismatch } from "../grading/signals";
import { LIBRARY } from "../model/library";
import type { Circuit, Part, Project } from "../model/types";
import { Engine } from "../sim/engine";
import { getProgress } from "../state/storage";
import type { Level, LevelIO } from "./levels";
import { LEVELS, levelById, SCREEN_ID } from "./levels";
export { SCREEN_ID };
import { runSpec, type CpuRun } from "../cpu8/harness";

export interface CaseResult {
  mismatch?: Mismatch;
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
  /** An unsettled circuit is inconclusive when the work budget ran out. */
  settleFailure?: "budget" | "feedback";
  oscillating: boolean;
  /** CPU levels: one harness run per program and input queue (a case per run). */
  cpu?: CpuRun[];
}

export interface RunOptions {
  /** CPU levels: stop at the first failing program (live checking while you build). */
  fast?: boolean;
}


const ioId = (label: string) => `io_${label}`;

export function combos(ios: LevelIO[]): number[][] {
  const total = ios.reduce((s, x) => s + (x.bits ?? 1), 0);
  if (total >= 31) return inputRows(ios.map(io => ({ label: io.label, bits: io.bits ?? 1 })));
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
    const settleFailure = e.settleFailure ?? runs.find(run => run.settleFailure)?.settleFailure;
    const oscillating = !!settleFailure;
    const st = e.stats();
    return { cases, pass: runs.length === total && runs.every((r) => r.pass), gates: st.gates, critical: st.critical, oscillating, ...(settleFailure && { settleFailure }), cpu: runs };
  }
  if (level.frame) return runFrame(level, e, project.circuits[project.main]!);
  const main = project.circuits[project.main]!;
  const cases: CaseResult[] = [];
  const { bound, problems } = bindIO(main, level.inputs, level.outputs);
  const st = e.stats();
  const invalid = problems.length > 0 || (!!level.fn && (st.loops || usesTime(project, project.main)));
  let settleFailure = e.settleFailure;
  const check = (inputs: Record<string, number>, expected: Record<string, number>) => {
    settleFailure ??= e.settleFailure;
    const observation = checkOutputs(e, bound, expected);
    cases.push({ inputs, expected, ...observation, pass: observation.pass && !invalid });
  };

  if (level.fn) {
    for (const row of level.cases ?? combos(level.inputs)) {
      const inputs = Object.fromEntries(level.inputs.map((io, i) => [io.label, row[i]!]));
      driveRow(e, bound, inputs);
      const out = level.fn(row);
      const expected: Record<string, number> = {};
      level.outputs.forEach((o, i) => (expected[o.label] = out[i]!));
      check(inputs, expected);
    }
  } else if (level.steps) {
    const state: Record<string, number> = Object.fromEntries(level.inputs.map((i) => [i.label, 0]));
    driveRow(e, bound, state);
    for (const step of level.steps) {
      if (step.set) {
        Object.assign(state, step.set);
        driveRow(e, bound, step.set);
        settleFailure ??= e.settleFailure;
      }
      if (step.expect) check({ ...state }, step.expect);
    }
  }
  settleFailure ??= e.settleFailure;
  const pass = cases.length > 0 && cases.every((c) => c.pass) && !settleFailure;
  return { cases, pass, gates: st.gates, critical: st.critical, oscillating: !!settleFailure, ...(settleFailure && { settleFailure }) };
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
  let settleFailure = e.settleFailure;
  if (clk && !settleFailure) {
    e.setInput(clk.id, 0);
    settleFailure = e.settleFailure;
    for (let i = 0; i < spec.cycles && !settleFailure; i++) {
      e.setInput(clk.id, 1);
      if (!e.settleFailure) e.setInput(clk.id, 0);
      settleFailure = e.settleFailure;
    }
  }
  const fb = screenPixels(e);
  const cases: CaseResult[] = spec.image.map((want, i) => {
    const got = fb ? fb[i] ?? 0 : ("X" as const);
    return { inputs: { X: i % spec.size, Y: Math.floor(i / spec.size) }, expected: { C: want }, got: { C: got }, pass: got === want };
  });
  const st = e.stats();
  return { cases, pass: !!clk && !!fb && cases.every((c) => c.pass) && !settleFailure, gates: st.gates, critical: st.critical, oscillating: !!settleFailure, ...(settleFailure && { settleFailure }) };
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

/** Outlines (name, colour, pins) of a level's chips the project lacks, so a picture hint can still draw them. */
export function chipOutlines(level: Level, project: Project): Record<string, Circuit> {
  const out: Record<string, Circuit> = {};
  for (const id of level.chips) {
    const chipId = chipIdFor(id);
    const source = levelById(id);
    if (project.circuits[chipId] || !source?.unlock) continue;
    const p = buildLevelProject(source);
    out[chipId] = { ...p.circuits[p.main]!, id: chipId, name: source.unlock.name, glyph: source.unlock.glyph, color: source.unlock.color, isChip: true };
  }
  return out;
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
