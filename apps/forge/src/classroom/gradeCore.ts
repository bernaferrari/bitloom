/*
 * Classroom grading core: one pure function, `grade(project, spec)`, used by the student's Check in
 * the browser and by apps/forge-server on every submission (so a score can't be faked).
 *
 * Pure on purpose: it imports only the model, the simulator and the timing model, never React,
 * storage or Vite features, so the server can load this file directly with tsx.
 *
 * Classroom v1 rows are independent combinational checks. Explicit clock sequences use src/grading.
 */
import { LIBRARY } from "../model/library";
import type { Circuit, Part, Project } from "../model/types";
import { Engine } from "../sim/engine";
import { circuitTiming } from "../sim/timing";

/** A switch (input) or light (output) the tests refer to, by its label on the board. */
export interface PinSpec {
  label: string;
  bits: number;
}

/** One test: set these inputs, then these outputs must read exactly so (`null` = don't care). */
export interface TestVector {
  name?: string;
  set: Record<string, number>;
  expect: Record<string, number | null>;
}

export interface TestSpec {
  v: 1;
  inputs: PinSpec[];
  outputs: PinSpec[];
  tests: TestVector[];
}

export interface TestResult {
  name: string;
  pass: boolean;
  set: Record<string, number>;
  expect: Record<string, number | null>;
  got: Record<string, number | "X">;
}

export interface GradeMetrics {
  /** Gate count, as everywhere else in Forge (an n-input gate counts n − 1). */
  gates: number;
  /** Slowest settle time of the top-level circuit, in picoseconds (src/sim/timing.ts). */
  ps: number;
  parts: number;
  wires: number;
}

export interface GradeResult {
  score: number;
  maxScore: number;
  tests: TestResult[];
  metrics: GradeMetrics;
  /** A locked part was removed or changed: nothing counts. */
  lockedBroken?: string[];
  /** The circuit never settled (a loop that keeps flipping). */
  oscillating?: boolean;
  /** The board could not be graded at all (too big, malformed). Score is 0. */
  error?: string;
}

/** The minimal project the grader needs; a Forge `Project` fits, and so does the server's `{root, circuits}`. */
export interface GradeProject {
  main: string;
  circuits: Record<string, Circuit>;
  name?: string;
}

export interface GradeOptions {
  /** Part ids in the starter's main circuit that students may not change. */
  locked?: string[];
  /** The starter, to compare locked parts against. */
  starter?: GradeProject;
}

export const SPEC_LIMITS = {
  pins: 16,
  bits: 32,
  tests: 512,
  /** Exhaustive generation up to this many input bits (256 rows); beyond it, a fixed sample. */
  exhaustiveBits: 8,
  sample: 64,
  label: 40,
  name: 80,
  /** Chips inside chips multiply; refuse to unfold beyond this many parts. */
  instances: 20_000,
} as const;

const INPUT_KINDS = new Set(["switch", "button", "number"]);
const OUTPUT_KINDS = new Set(["led", "probe"]);
const widthOf = (p: Part) => (p.kind === "number" || p.kind === "probe" ? Math.max(1, Math.min(SPEC_LIMITS.bits, Number(p.props.bits ?? 4) || 1)) : 1);
const byPlace = (a: Part, b: Part) => a.y - b.y || a.x - b.x;
const maskOf = (bits: number) => (bits >= 32 ? 0xffffffff : (1 << bits) - 1);

function findIO(c: Circuit, label: string, dir: "input" | "output"): Part | undefined {
  return c.parts.find((p) => p.label === label && LIBRARY[p.kind]?.boundary === dir);
}

function instanceCount(project: GradeProject): number {
  const memo = new Map<string, number>();
  const visit = (id: string, stack: Set<string>): number => {
    const known = memo.get(id);
    if (known !== undefined) return known;
    const c = project.circuits[id];
    if (!c || stack.has(id)) return 0;
    stack.add(id);
    let n = 0;
    for (const p of c.parts) {
      n += 1;
      if (p.kind === "chip") n += visit(String(p.props?.circuit), stack);
      if (n > SPEC_LIMITS.instances) break;
    }
    stack.delete(id);
    memo.set(id, n);
    return n;
  };
  return visit(project.main, new Set());
}

/** Which locked parts were removed or changed (kind, label or width). Empty when all are intact. */
export function brokenLocks(project: GradeProject, starter: GradeProject | undefined, locked: string[] = []): string[] {
  if (!starter || !locked.length) return [];
  const before = starter.circuits[starter.main];
  const after = project.circuits[project.main];
  if (!before) return [];
  const broken: string[] = [];
  for (const id of locked) {
    const a = before.parts.find((p) => p.id === id);
    if (!a) continue;
    const b = after?.parts.find((p) => p.id === id);
    if (!b || b.kind !== a.kind || (b.label ?? "") !== (a.label ?? "") || JSON.stringify(Object.entries(b.props ?? {}).sort()) !== JSON.stringify(Object.entries(a.props ?? {}).sort())) broken.push(a.label || id);
  }
  return broken;
}

const testName = (t: TestVector, spec: TestSpec, i: number) =>
  t.name?.trim() || spec.inputs.map((io) => `${io.label}=${t.set[io.label] ?? 0}`).join(" ") || `#${i + 1}`;

/** Normalise a Forge project to what the engine needs (parts always carry rot and props). */
function asProject(p: GradeProject): Project {
  const circuits: Record<string, Circuit> = {};
  for (const [id, c] of Object.entries(p.circuits)) {
    circuits[id] = {
      ...c,
      id,
      parts: c.parts.map((part) => ({ ...part, rot: part.rot ?? 0, props: part.props ?? {} })),
      wires: c.wires ?? [],
      notes: c.notes ?? [],
    };
  }
  return { id: "grade", name: p.name ?? "Submission", main: p.main, circuits, updatedAt: 0 };
}

const empty = (spec: TestSpec, error: string): GradeResult => ({
  score: 0,
  maxScore: spec.tests.length,
  tests: [],
  metrics: { gates: 0, ps: 0, parts: 0, wires: 0 },
  error,
});

/** Run every test against the board. Never throws: a board that can't run scores 0 with `error`. */
export function grade(raw: GradeProject, spec: TestSpec, opts: GradeOptions = {}): GradeResult {
  const main = raw.circuits[raw.main];
  if (!main) return empty(spec, "no_main");
  if (instanceCount(raw) > SPEC_LIMITS.instances) return empty(spec, "too_big");
  const project = asProject(raw);
  const circuit = project.circuits[project.main]!;
  for (const [direction, pins] of [["input", spec.inputs], ["output", spec.outputs]] as const) {
    for (const pin of pins) {
      const matches = circuit.parts.filter(part => part.label === pin.label && LIBRARY[part.kind]?.boundary === direction);
      if (matches.length !== 1 || widthOf(matches[0]!) !== pin.bits) return empty(spec, "pin_mismatch");
    }
  }
  let engine: Engine;
  try {
    const compiled = compileCombinational(project);
    if (typeof compiled === "string") return empty(spec, compiled);
    engine = compiled;
  } catch {
    return empty(spec, "malformed");
  }
  let oscillating = false;
  const tests: TestResult[] = [];
  for (const [i, t] of spec.tests.entries()) {
    for (const io of spec.inputs) {
      const part = findIO(circuit, io.label, "input");
      if (part) engine.setInput(part.id, (t.set[io.label] ?? 0) & maskOf(io.bits));
    }
    if (engine.oscillating) oscillating = true;
    const got: Record<string, number | "X"> = {};
    let pass = true;
    for (const io of spec.outputs) {
      const want = t.expect[io.label];
      const part = findIO(circuit, io.label, "output");
      let value: number | "X" = "X";
      if (part) {
        const { v, u } = engine.value(engine.netAt(part.id, "i", "in"), io.bits);
        value = u ? "X" : (v & maskOf(io.bits)) >>> 0;
      }
      got[io.label] = value;
      if (want !== null && want !== undefined && value !== want) pass = false;
    }
    tests.push({ name: testName(t, spec, i), pass: pass && !engine.oscillating, set: t.set, expect: t.expect, got });
  }
  oscillating ||= engine.oscillating;
  const stats = engine.stats();
  let ps = 0;
  try {
    ps = Math.round(circuitTiming(circuit, project).slowestPs);
  } catch {
    ps = 0;
  }
  const metrics: GradeMetrics = { gates: stats.gates, ps, parts: circuit.parts.length, wires: circuit.wires.length };
  const lockedBroken = brokenLocks(raw, opts.starter, opts.locked);
  const passed = tests.filter((t) => t.pass).length;
  return {
    score: lockedBroken.length || oscillating ? 0 : passed,
    maxScore: spec.tests.length,
    tests,
    metrics,
    ...(lockedBroken.length ? { lockedBroken } : {}),
    ...(oscillating ? { oscillating } : {}),
  };
}

/* ---------- Tests from the teacher's board ---------- */

export type SpecRefusal = "noSwitches" | "noLights" | "clocked" | "feedback" | "unplugged" | "tooMany";

function usesTime(project: GradeProject, id: string, seen = new Set<string>()): boolean {
  const c = project.circuits[id];
  if (!c || seen.has(id)) return false;
  seen.add(id);
  return c.parts.some((p) => p.kind === "clock" || LIBRARY[p.kind]?.category === "memory" || (p.kind === "chip" && usesTime(project, String(p.props?.circuit), seen)));
}

/** Both sides of a truth table must be independent of row order. The flattened
 * engine catches feedback across chip boundaries even when the loop settles. */
function compileCombinational(project: Project): Engine | "clocked" | "feedback" {
  if (usesTime(project, project.main)) return "clocked";
  const engine = new Engine();
  engine.compile(project, project.main);
  return engine.stats().loops ? "feedback" : engine;
}

/** The board's switches and lights, in reading order, with the labels the tests use. */
export function boundaryOf(project: GradeProject): { inputs: Part[]; outputs: Part[] } {
  const main = project.circuits[project.main];
  const parts = main?.parts ?? [];
  return {
    inputs: parts.filter((p) => INPUT_KINDS.has(p.kind)).sort(byPlace),
    outputs: parts.filter((p) => OUTPUT_KINDS.has(p.kind)).sort(byPlace),
  };
}

/** Deterministic input rows: every combination up to 8 bits, otherwise edges, walking ones and a seeded sample. */
export function inputRows(inputs: PinSpec[]): number[][] {
  const total = inputs.reduce((n, io) => n + io.bits, 0);
  const split = (n: number) => {
    let shift = total;
    return inputs.map((io) => {
      shift -= io.bits;
      return Number((BigInt(n) >> BigInt(shift)) & BigInt(maskOf(io.bits)));
    });
  };
  if (total <= SPEC_LIMITS.exhaustiveBits) return Array.from({ length: 2 ** total }, (_, n) => split(n));
  const rows: number[][] = [inputs.map(() => 0), inputs.map((io) => maskOf(io.bits))];
  for (const [i] of inputs.entries()) rows.push(inputs.map((io, j) => (j === i ? 1 : 0) & maskOf(io.bits)));
  let seed = 0x2545f491;
  const next = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return seed >>> 0;
  };
  while (rows.length < SPEC_LIMITS.sample) rows.push(inputs.map((io) => (next() & maskOf(io.bits)) >>> 0));
  const seen = new Set<string>();
  return rows.filter((r) => {
    const k = r.join(",");
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/**
 * Tests that describe what the teacher's board does now: every switch combination (or a fixed
 * sample for wide inputs) and what each light reads. Unlabelled switches and lights are named A, B…
 * and Y, Z… on the returned board, so the student's starter carries the same names.
 */
export function specFromBoard(project: Project): { ok: true; spec: TestSpec; project: Project } | { ok: false; reason: SpecRefusal } {
  const main = project.circuits[project.main];
  if (!main) return { ok: false, reason: "noSwitches" };
  const named = nameBoundary(project);
  const { inputs: ins, outputs: outs } = boundaryOf(named);
  if (!ins.length) return { ok: false, reason: "noSwitches" };
  if (!outs.length) return { ok: false, reason: "noLights" };
  if (ins.length > SPEC_LIMITS.pins || outs.length > SPEC_LIMITS.pins) return { ok: false, reason: "tooMany" };
  const inputs = ins.map((p) => ({ label: p.label!, bits: widthOf(p) }));
  const outputs = outs.map((p) => ({ label: p.label!, bits: widthOf(p) }));
  const engine = compileCombinational(named);
  if (typeof engine === "string") return { ok: false, reason: engine };
  const tests: TestVector[] = [];
  for (const row of inputRows(inputs)) {
    const set: Record<string, number> = {};
    ins.forEach((p, i) => {
      set[inputs[i]!.label] = row[i]!;
      engine.setInput(p.id, row[i]!);
    });
    const expect: Record<string, number | null> = {};
    for (const [i, p] of outs.entries()) {
      const width = outputs[i]!.bits;
      const { v, u } = engine.value(engine.netAt(p.id, "i", "in"), width);
      if (u) return { ok: false, reason: "unplugged" };
      expect[outputs[i]!.label] = (v & maskOf(width)) >>> 0;
    }
    tests.push({ set, expect });
  }
  return { ok: true, spec: { v: 1, inputs, outputs, tests }, project: named };
}

/** Give every switch and light a unique label (A, B… / Y, Z…), keeping the ones already set. */
export function nameBoundary(project: Project): Project {
  const main = project.circuits[project.main];
  if (!main) return project;
  const { inputs, outputs } = boundaryOf(project);
  const used = new Set<string>();
  const renamed = new Map<string, Part>();
  const pick = (parts: Part[], pool: string[]) => {
    for (const [i, p] of parts.entries()) {
      let label = p.label?.trim();
      if (!label || used.has(label)) label = pool.find((name) => !used.has(name)) ?? `${pool[0]}${i + 1}`;
      used.add(label);
      if (label !== p.label) renamed.set(p.id, { ...p, label });
    }
  };
  pick(inputs, ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P"]);
  pick(outputs, ["Y", "Z", "W", "V", "U", "T", "S", "R", "Q"]);
  if (!renamed.size) return project;
  return { ...project, circuits: { ...project.circuits, [main.id]: { ...main, parts: main.parts.map((p) => renamed.get(p.id) ?? p) } } };
}
