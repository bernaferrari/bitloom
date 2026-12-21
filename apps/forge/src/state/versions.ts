import { memoryBits } from "../game/designCost";
import type { Circuit, Project } from "../model/types";
import type { Level } from "../game/levels";
import { runLevel } from "../game/runner";
import { scoreOf } from "../game/score";
import { circuitTiming } from "../sim/timing";
import { repairProject } from "./saves";
import { getProgress } from "./storage";

export interface Design {
  name: string;
  time: number;
  circuits: Project["circuits"];
}
const key = (id: string) => "forge:versions:v1:" + id;
export const designLimit = 4;

// Capture the actual chip definitions in use. Unused library chips can be
// large and remain available from the current project when switching.
export function takeDesign(project: Project, name: string): Design {
  const circuits: Record<string, Circuit> = {};
  function visit(id: string) {
    const c = project.circuits[id];
    if (!c || Object.hasOwn(circuits, id)) return;
    circuits[id] = c;
    for (const part of c.parts) {
      if (part.kind === "chip" && typeof part.props.circuit === "string") visit(part.props.circuit);
    }
  }
  visit(project.main);
  return { circuits, name: name.trim().slice(0, 48), time: Date.now() };
}
export function readDesigns(project: Project): Design[] {
  if (!project.levelId) return [];
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(key(project.levelId)) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw.slice(0, designLimit).flatMap((d) => {
      if (
        typeof d?.name !== "string" ||
        !Number.isFinite(d.time) ||
        !Array.isArray(d.circuits?.[project.main]?.parts)
      )
        return [];
      const { circuits } = repairProject({ ...project, circuits: d.circuits });
      return [{ name: d.name.slice(0, 48), time: d.time, circuits }];
    });
  } catch {
    return [];
  }
}
export function installedDesign(project: Project, name: string): Design | undefined {
  const entry = project.levelId ? getProgress()[project.levelId] : undefined;
  if (!entry || entry.main !== project.main || !entry.circuits[entry.main]) return;
  return { name, time: entry.solvedAt, circuits: entry.circuits };
}
export function writeDesigns(id: string, designs: Design[]) {
  if (designs.length > designLimit) return false;
  try {
    localStorage.setItem(key(id), JSON.stringify(designs));
    return true;
  } catch {
    return false;
  }
}
export function versionProject(project: Project, design: Design) {
  return { ...project, circuits: { ...project.circuits, ...design.circuits } };
}
export function measureDesign(level: Level, project: Project) {
  try {
    const result = runLevel(level, project);
    const ps = Math.round(circuitTiming(project.circuits[project.main]!, project).periodPs);
    return {
      gates: result.gates,
      memory: memoryBits(project),
      ps,
      pass: result.pass,
      score: scoreOf(level, result),
      right: result.cases.filter((r) => r.pass).length,
      total: result.cases.length,
    };
  } catch {
    return undefined;
  }
}
