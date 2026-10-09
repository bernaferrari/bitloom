/**
 * Dev benchmark fixtures for the 2D canvas: big factories built from XOR lanes.
 *
 *   import { buildBenchProject } from "./canvas/bench";
 *   loadProject(buildBenchProject(2000));   // ~2,000 parts, ~3,500 wires
 */
import type { Part, Project, Wire } from "../model/types";
import { buildScene, computeNets, type NetSource } from "./scene";

export interface BenchOptions {
  /** XOR gates per lane (default 16). Each lane is 2 switches → chain of XORs → 1 light. */
  chain?: number;
  /** Lanes per column before starting a new column (default: roughly square layout). */
  lanesPerColumn?: number;
}

/** A project with about `targetParts` parts laid out on a grid of XOR lanes (≈1.7 wires per part). */
export function buildBenchProject(targetParts = 2000, opts: BenchOptions = {}): Project {
  const chain = Math.max(1, opts.chain ?? 16);
  const perLane = chain + 3;
  const lanes = Math.max(1, Math.round(targetParts / perLane));
  const laneW = 8 + chain * 8 + 8;
  const laneH = 8;
  const perCol = opts.lanesPerColumn ?? Math.max(1, Math.ceil(Math.sqrt((lanes * laneW) / laneH)));
  const parts: Part[] = [];
  const wires: Wire[] = [];
  let wid = 0;
  const wire = (a: string, ap: string, b: string, bp: string) => wires.push({ id: `bw${wid++}`, from: { part: a, pin: ap }, to: { part: b, pin: bp } });
  for (let l = 0; l < lanes; l++) {
    const x0 = Math.floor(l / perCol) * (laneW + 6);
    const y0 = (l % perCol) * laneH;
    const sa = `L${l}_a`;
    const sb = `L${l}_b`;
    parts.push({ id: sa, kind: "switch", x: x0, y: y0, rot: 0, props: {}, label: `A${l}` });
    parts.push({ id: sb, kind: "switch", x: x0, y: y0 + 3, rot: 0, props: {}, label: `B${l}` });
    let prev = "";
    for (let i = 0; i < chain; i++) {
      const id = `L${l}_x${i}`;
      parts.push({ id, kind: "xor", x: x0 + 8 + i * 8, y: y0, rot: 0, props: {} });
      if (i === 0) {
        wire(sa, "o", id, "i0");
        wire(sb, "o", id, "i1");
      } else {
        wire(prev, "o", id, "i0");
        wire(i % 2 ? sa : sb, "o", id, "i1");
      }
      prev = id;
    }
    const led = `L${l}_y`;
    parts.push({ id: led, kind: "led", x: x0 + 8 + chain * 8, y: y0 + 1, rot: 0, props: {}, label: `Y${l}` });
    wire(prev, "o", led, "i");
  }
  const main = { id: "bench", name: "Bench", parts, wires, notes: [] };
  return { id: "bench", name: `Bench ${parts.length} parts`, main: main.id, circuits: { [main.id]: main }, updatedAt: 0 };
}

export interface BenchResult {
  parts: number;
  wires: number;
  /** Full scene build: geometry, routes, path strings, lookups (ms). */
  sceneMs: number;
  /** Net resolution for every pin and wire (ms). */
  netsMs: number;
  /** Incremental rebuild after moving one part (ms). */
  moveMs: number;
}

/** Time the per-change precomputation the canvas does (median of `runs`). Pure logic, no DOM. */
export function runSceneBench(project: Project, eng: NetSource, runs = 5): BenchResult {
  const circuit = project.circuits[project.main]!;
  const scene: number[] = [];
  const nets: number[] = [];
  const move: number[] = [];
  for (let r = 0; r < runs; r++) {
    const t0 = performance.now();
    const s = buildScene(circuit, project);
    const t1 = performance.now();
    computeNets(s, eng);
    const t2 = performance.now();
    const moved = { ...circuit, parts: circuit.parts.map((p, i) => (i === 5 + r ? { ...p, x: p.x + 1 } : p)) };
    const t3 = performance.now();
    buildScene(moved, { ...project, circuits: { ...project.circuits, [moved.id]: moved } }, s);
    const t4 = performance.now();
    scene.push(t1 - t0);
    nets.push(t2 - t1);
    move.push(t4 - t3);
  }
  const med = (a: number[]) => [...a].sort((x, y) => x - y)[a.length >> 1]!;
  return { parts: circuit.parts.length, wires: circuit.wires.length, sceneMs: med(scene), netsMs: med(nets), moveMs: med(move) };
}
