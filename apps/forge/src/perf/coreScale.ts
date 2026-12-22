// Run from the repository root with pnpm --dir apps/forge exec tsx src/perf/coreScale.ts
import { buildCoreArray, coreCounts, runCoreExperiment, taps } from "../game/coreArray";
import { findChips } from "../model/findChips";
import { Engine } from "../sim/engine";
import { Timeline } from "../sim/timeline";
import { medianMs } from "./measure";

function exercise(count: (typeof coreCounts)[number] | 64 | 128) {
  const project = buildCoreArray(count);
  const history = new Timeline();
  const sim = new Engine(history);
  const start = performance.now();
  sim.compile(project, project.main);
  const compile = performance.now() - start;
  if (!runCoreExperiment(sim, count)) throw Error("RAM not found");
  const cores = project.circuits[project.main]!.parts;
  const ports = taps.map((t) => cores.map((c) => sim.netAt(c.id, t.id, "out")));
  const search = findChips(project, "Fetch", count + 1);
  const scan = performance.now();
  const hit = history.firstDifference(ports, sim.v.length);
  const compare = performance.now() - scan;
  if (!hit || search.length !== count) throw Error("Missing core or mismatch at " + count);
  const retained = history.length;
  history.seek(sim, hit.index);
  const divergent = ports[hit.group]!.filter((n) => sim.v[n] !== 8);
  if (
    sim.ticks !== 105 ||
    taps[hit.group]?.id !== "MEM" ||
    divergent.length !== 1 ||
    divergent[0] !== ports[hit.group]!.at(-1) ||
    sim.v[divergent[0]!] !== 9
  ) {
    throw Error("Wrong first difference at " + count);
  }
  if (!sim.pokeMemory("cpu" + count + "/memory/mem/ram", 0, 8)) throw Error("Repair failed");
  sim.tick();
  sim.tick();
  if (ports.some((group) => group.some((n) => sim.v[n] !== sim.v[group[0]!] || sim.u[n])))
    throw Error("Outputs still differ");
  const cycle = medianMs(() => {
    sim.tick();
    sim.tick();
  }, 9);
  return {
    cores: count,
    nodes: sim.nodes.length,
    nets: sim.v.length,
    found: search.length,
    retained,
    compileMs: Math.round(compile),
    cycleMs: +cycle.toFixed(2),
    compareMs: +compare.toFixed(2),
  };
}
console.table(([...coreCounts, 64, 128] as const).map(exercise));
