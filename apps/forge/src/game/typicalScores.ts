import { LIBRARY } from "../model/library";
import type { Circuit, Part, Project, Wire } from "../model/types";
import { Engine } from "../sim/engine";
import { circuitTiming } from "../sim/timing";
import { levelById, type Level } from "./levels";
import { buildLevelProject, chipIdFor } from "./runner";
import { scoreOf } from "./score";
import { REFERENCES, placeReference } from "./solutions";

/*
 * "Where do I rank?" without pretending to have players.
 *
 * Forge has no puzzle leaderboard of its own yet, so the histograms after a solve are built from a
 * seeded, clearly labelled set of TYPICAL SOLUTIONS: the reference solution plus the variations
 * people really make, each one built as a real circuit and measured with the same rules as yours
 * (gates from the simulator, delay from the logical-effort timing model):
 *
 *   spare      a gate left on the board that drives nothing (+1 gate, same speed)
 *   unshare    a gate copied so each reader gets its own (+1 gate, often a little faster: less load)
 *   padOut     a double inversion before an output (+2 gates, slower)
 *   padIn      a double inversion after an input (+2 gates, slower)
 *
 * How common each variation is comes from fixed weights and a hash of the puzzle id, so the
 * distribution is the same on every device and in every test run. When a community server is
 * configured, LevelPanel replaces this with real standings (see ui/game/ScoreSpread.tsx).
 */

export interface Measure {
  gates: number;
  /** Slowest path (or clock period, with memory), in picoseconds, rounded. */
  ps: number;
}

export interface Sample extends Measure {
  /** How many typical solutions look like this one. */
  count: number;
}

export interface Bin {
  lo: number;
  hi: number;
  count: number;
}
/** Same shape as the community server's histograms (net/api.ts), so one chart draws both. */
export interface Histogram {
  min: number;
  max: number;
  bins: Bin[];
  overflow: boolean;
}

export type Metric = "gates" | "delay" | "product";

export const productOf = (m: Measure) => Math.max(1, m.gates) * Math.max(1, m.ps);
export const metricOf = (m: Measure, metric: Metric) => (metric === "gates" ? m.gates : metric === "delay" ? m.ps : productOf(m));

/** Gates and picoseconds of a circuit, measured exactly as a solved puzzle is. */
export function measureCircuit(project: Project, circuit: Circuit = project.circuits[project.main]!): Measure {
  const engine = new Engine();
  engine.compile(project, project.main);
  return { gates: engine.stats().gates, ps: Math.round(circuitTiming(circuit, project).periodPs) };
}

/* ---------- Variations, as real circuit edits ---------- */

type Variation = (c: Circuit, n: number) => Circuit | null;
const nandAt = (id: string, x: number, y: number): Part => ({ id, kind: "nand", x, y, rot: 0, props: { ...(LIBRARY.nand?.defaults ?? {}) } });
const wire = (id: string, from: string, fromPin: string, to: string, toPin: string): Wire => ({ id, from: { part: from, pin: fromPin }, to: { part: to, pin: toPin } });
const isInput = (p: Part) => LIBRARY[p.kind]?.boundary === "input" && (Number(p.props.bits ?? 1) || 1) === 1;
const isOutput = (p: Part) => LIBRARY[p.kind]?.boundary === "output" && (Number(p.props.bits ?? 1) || 1) === 1;

/** `n` NANDs that drive nothing, fed by the first input. */
const spare: Variation = (c, n) => {
  const src = c.parts.find(isInput);
  if (!src || n === 0) return n === 0 ? c : null;
  const parts = [...c.parts];
  const wires = [...c.wires];
  for (let i = 0; i < n; i++) {
    const id = `tv_sp${i}`;
    parts.push(nandAt(id, 0, 40 + i * 6));
    wires.push(wire(`${id}_a`, src.id, "o", id, "i0"), wire(`${id}_b`, src.id, "o", id, "i1"));
  }
  return { ...c, parts, wires };
};

/** NOT(NOT(x)) inserted on every wire leaving `from` (or entering `to`). */
function doubleInvert(c: Circuit, picks: Wire[], tag: string): Circuit | null {
  if (!picks.length) return null;
  const a = `tv_${tag}a`;
  const b = `tv_${tag}b`;
  const src = picks[0]!.from;
  const set = new Set(picks.map((w) => w.id));
  const wires = c.wires.filter((w) => !set.has(w.id));
  wires.push(wire(`${a}_0`, src.part, src.pin, a, "i0"), wire(`${a}_1`, src.part, src.pin, a, "i1"), wire(`${b}_0`, a, "o", b, "i0"), wire(`${b}_1`, a, "o", b, "i1"));
  for (const w of picks) wires.push({ ...w, id: `${w.id}_${tag}`, from: { part: b, pin: "o" }, via: undefined });
  return { ...c, parts: [...c.parts, nandAt(a, 0, 52), nandAt(b, 6, 52)], wires };
}
const padOut: Variation = (c, n) => {
  if (!n) return c;
  const out = c.parts.find(isOutput);
  const into = out ? c.wires.filter((w) => w.to.part === out.id) : [];
  return into.length === 1 ? doubleInvert(c, into, "po") : null;
};
const padIn: Variation = (c, n) => {
  if (!n) return c;
  const src = c.parts.find(isInput);
  return src ? doubleInvert(c, c.wires.filter((w) => w.from.part === src.id), "pi") : null;
};

/** The first gate that feeds two or more readers is duplicated; the second half of its readers move to the copy. */
const unshare: Variation = (c, n) => {
  if (!n) return c;
  for (const p of c.parts) {
    if (!LIBRARY[p.kind]?.isGate) continue;
    const outs = c.wires.filter((w) => w.from.part === p.id);
    if (outs.length < 2) continue;
    const copy: Part = { ...p, id: "tv_un", y: p.y + 4 };
    const moved = new Set(outs.slice(Math.ceil(outs.length / 2)).map((w) => w.id));
    const wires = c.wires.map((w) => (moved.has(w.id) ? { ...w, from: { ...w.from, part: copy.id } } : w));
    for (const w of c.wires) if (w.to.part === p.id) wires.push({ ...w, id: `${w.id}_un`, to: { ...w.to, part: copy.id }, via: undefined });
    return { ...c, parts: [...c.parts, copy], wires };
  }
  return null;
};

/** Relative frequency of each variation (how often people leave it in). */
const SPARE = [1, 0.42, 0.18, 0.07];
const UNSHARE = [1, 0.55];
const PAD_OUT = [1, 0.3];
const PAD_IN = [1, 0.22];
const PEOPLE = 140;

/** A stable 0..1 from a string (FNV-1a), so the "community" never reshuffles. */
export function hash01(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967296;
}

const cache = new Map<string, Sample[] | null>();
/** Forget measured samples (tests use it to prove a rebuild gives the same community). */
export const resetTypicalSamples = () => cache.clear();

/** The typical solutions for a puzzle, or null when it has no measurable reference (CPU, GPU, first wire). */
export function typicalSamples(level: Level): Sample[] | null {
  if (cache.has(level.id)) return cache.get(level.id)!;
  let out: Sample[] | null = null;
  try {
    out = buildSamples(level);
  } catch {
    out = null;
  }
  cache.set(level.id, out);
  return out;
}

/**
 * A puzzle's board with the reference solution on it. Chips it uses are the references of the
 * puzzles that earn them (never the player's own chips), so every device measures the same thing.
 */
export function referenceProject(level: Level, depth = 0): Project {
  const fresh = buildLevelProject(level);
  const main = fresh.circuits[fresh.main]!;
  const circuits: Record<string, Circuit> = {};
  if (depth < 8)
    for (const dep of level.chips) {
      const lv = levelById(dep);
      if (!lv?.unlock || circuits[chipIdFor(dep)]) continue;
      const inner = referenceProject(lv, depth + 1);
      for (const [id, c] of Object.entries(inner.circuits)) if (id !== inner.main && !circuits[id]) circuits[id] = c;
      const sol = inner.circuits[inner.main]!;
      circuits[chipIdFor(dep)] = { ...sol, id: chipIdFor(dep), name: lv.unlock.name, glyph: lv.unlock.glyph, color: lv.unlock.color, isChip: true, parts: sol.parts.map((p) => ({ ...p, locked: false })) };
    }
  const project: Project = { ...fresh, circuits: { ...circuits, [fresh.main]: main } };
  const ref = placeReference(level, main, project, "full", "r_");
  project.circuits[fresh.main] = { ...main, parts: [...main.parts, ...ref.parts], wires: [...main.wires, ...ref.wires] };
  return project;
}

function buildSamples(level: Level): Sample[] | null {
  if (level.cpu || level.frame || level.id === "wire" || !REFERENCES[level.id]) return null;
  const project = referenceProject(level);
  const solved = project.circuits[project.main]!;
  // Only where the reference is the design "Our best" talks about: some references use ready-made
  // blocks that the puzzle asks players to build from chips, and those would not be comparable.
  const engine = new Engine();
  engine.compile(project, project.main);
  if (scoreOf(level, engine.stats()) !== level.par) return null;
  const merged = new Map<string, Sample>();
  UNSHARE.forEach((wu, u) =>
    SPARE.forEach((ws, s) =>
      PAD_OUT.forEach((wo, o) =>
        PAD_IN.forEach((wi, i) => {
          let c: Circuit | null = solved;
          for (const [vary, k] of [[unshare, u], [spare, s], [padOut, o], [padIn, i]] as const) c = c && vary(c, k);
          if (!c) return;
          const key = `${level.id}:${u}${s}${o}${i}`;
          // ±25% so neighbouring bars never look machine-made, always the same per puzzle
          const count = Math.round(PEOPLE * wu * ws * wo * wi * (0.75 + 0.5 * hash01(key)));
          if (count < 1 && (u || s || o || i)) return;
          const m = measureCircuit({ ...project, circuits: { ...project.circuits, [project.main]: c } }, c);
          const id = `${m.gates}/${m.ps}`;
          const prev = merged.get(id);
          if (prev) prev.count += Math.max(1, count);
          else merged.set(id, { ...m, count: Math.max(1, count) });
        }),
      ),
    ),
  );
  const samples = [...merged.values()];
  return samples.length ? samples : null;
}

/** Equal-width bins over whole numbers, the long tail clipped at p95 (the server's rule, with counts). */
export function histogramOf(values: { v: number; n: number }[], maxBins = 10): Histogram {
  const sorted = values.filter((x) => x.n > 0).sort((a, b) => a.v - b.v);
  if (!sorted.length) return { min: 0, max: 0, bins: [], overflow: false };
  const total = sorted.reduce((s, x) => s + x.n, 0);
  const min = sorted[0]!.v;
  const max = sorted[sorted.length - 1]!.v;
  let seen = 0;
  let cap = max;
  if (total >= 20)
    for (const x of sorted) {
      seen += x.n;
      if (seen >= total * 0.95) {
        cap = Math.max(min, x.v);
        break;
      }
    }
  const width = Math.max(1, Math.ceil((cap - min + 1) / maxBins));
  const n = Math.max(1, Math.ceil((cap - min + 1) / width));
  const bins: Bin[] = Array.from({ length: n }, (_, i) => ({ lo: min + i * width, hi: min + (i + 1) * width - 1, count: 0 }));
  for (const x of sorted) bins[Math.min(n - 1, Math.floor((x.v - min) / width))]!.count += x.n;
  return { min, max, bins, overflow: cap < max };
}

export interface Spread {
  total: number;
  hist: Record<Metric, Histogram>;
  /** Share of typical solutions strictly worse than `mine` on each metric, 0..100. */
  better: Record<Metric, number>;
}

const METRICS: Metric[] = ["gates", "delay", "product"];

export function spreadOf(samples: Sample[], mine: Measure): Spread {
  const total = samples.reduce((s, x) => s + x.count, 0);
  const hist = {} as Record<Metric, Histogram>;
  const better = {} as Record<Metric, number>;
  for (const metric of METRICS) {
    hist[metric] = histogramOf(samples.map((x) => ({ v: metricOf(x, metric), n: x.count })));
    const me = metricOf(mine, metric);
    const worse = samples.reduce((s, x) => s + (metricOf(x, metric) > me ? x.count : 0), 0);
    better[metric] = total ? Math.round((worse / total) * 100) : 0;
  }
  return { total, hist, better };
}

/** Which bar a value falls in (values outside the range sit on the nearest end). */
export function binIndex(hist: Histogram, value: number): number {
  if (!hist.bins.length) return -1;
  const i = hist.bins.findIndex((b) => value >= b.lo && value <= b.hi);
  if (i >= 0) return i;
  return value < hist.bins[0]!.lo ? 0 : hist.bins.length - 1;
}

/** The metric a puzzle is scored on, in histogram terms. */
export const scoredMetric = (level: Level): Metric => (level.score === "delay" ? "delay" : level.score === "area×delay" ? "product" : "gates");

const refCache = new Map<string, Measure | null>();
/**
 * Gates and picoseconds of our reference design: the "par" a puzzle shows next to its score target.
 * Null when there is no comparable reference (CPU, GPU, the first wire) or it does not score par.
 */
export function referenceMeasure(level: Level): Measure | null {
  if (refCache.has(level.id)) return refCache.get(level.id)!;
  let out: Measure | null = null;
  try {
    if (!level.cpu && !level.frame && level.id !== "wire" && REFERENCES[level.id]) {
      const project = referenceProject(level);
      const engine = new Engine();
      engine.compile(project, project.main);
      if (scoreOf(level, engine.stats()) === level.par) out = measureCircuit(project);
    }
  } catch {
    out = null;
  }
  refCache.set(level.id, out);
  return out;
}
