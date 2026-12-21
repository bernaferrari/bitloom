import { Engine } from "../sim/engine";
import { circuitTiming } from "../sim/timing";
import type { Project } from "../model/types";
import { referenceMeasure, referenceProject } from "./typicalScores";
import { scoreOf } from "./score";
import type { Level } from "./levels";

// Count memory capacity per physical instance. A ROM library definition
// costs nothing until used, and two copies of a chip need two memories.
export function memoryBits(project: Project) {
  const visiting = new Set<string>();
  const cache = new Map<string, number>();
  function size(id: string): number {
    if (visiting.has(id)) return 0;
    if (cache.has(id)) return cache.get(id)!;
    visiting.add(id);
    let total = 0;
    for (const part of project.circuits[id]?.parts ?? []) {
      if (part.kind === "ram" || part.kind === "rom") {
        const width = Number(part.props.bits ?? 8),
          addr = Number(part.props.addr ?? 4);
        if (
          Number.isInteger(width) &&
          width > 0 &&
          width <= 32 &&
          Number.isInteger(addr) &&
          addr > 0 &&
          addr <= 12
        )
          total += width * 2 ** addr;
      } else if (part.kind === "chip" && typeof part.props.circuit === "string")
        total += size(part.props.circuit);
    }
    visiting.delete(id);
    cache.set(id, total);
    return total;
  }
  return size(project.main);
}

export function cost(level: Level, project: Project) {
  const engine = new Engine();
  engine.compile(project, project.main);
  const stats = engine.stats();
  return {
    score: scoreOf(level, stats),
    gates: stats.gates,
    steps: stats.critical,
    ps: Math.round(circuitTiming(project.circuits[project.main]!, project).periodPs),
    memory: memoryBits(project),
  };
}
export function referenceCost(level: Level) {
  if (!referenceMeasure(level)) return;
  return cost(level, referenceProject(level));
}
