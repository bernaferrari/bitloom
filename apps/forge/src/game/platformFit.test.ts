import { describe, expect, it } from "vitest";
import { partBounds } from "../model/geometry";
import type { Circuit, Project } from "../model/types";
import { EXAMPLES } from "./examples";
import { LEVELS } from "./levels";
import { buildLevelProject } from "./runner";
import { REFERENCES, placeReference } from "./solutions";

/** Pairs of parts whose footprints overlap (touching edges is fine). */
export function overlaps(circuit: Circuit, project: Project) {
  const boxes = circuit.parts.map((part) => ({ part, b: partBounds(part, project) }));
  const found: string[] = [];
  for (let i = 0; i < boxes.length; i++)
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i]!, c = boxes[j]!;
      if (a.part.kind !== "chip" && c.part.kind !== "chip") continue;
      if (a.b.x < c.b.x + c.b.w && c.b.x < a.b.x + a.b.w && a.b.y < c.b.y + c.b.h && c.b.y < a.b.y + a.b.h)
        found.push(`${circuit.name}: ${a.part.id} (${a.part.kind}) × ${c.part.id} (${c.part.kind})`);
    }
  return found;
}

function everyCircuit(project: Project) {
  return Object.values(project.circuits).flatMap((circuit) => overlaps(circuit, project));
}

describe("platform sizes fit every shipped design", () => {
  it("examples: no chip overlaps a neighbour", () => {
    expect(EXAMPLES.flatMap((example) => everyCircuit(example.build()))).toEqual([]);
  });

  it("levels: no chip overlaps a neighbour on the starting board or in the reference solution", () => {
    const problems: string[] = [];
    for (const level of LEVELS) {
      const project = buildLevelProject(level);
      problems.push(...everyCircuit(project).map((p) => `${level.id} start · ${p}`));
      if (!REFERENCES[level.id]) continue;
      const main = project.circuits[project.main]!;
      const ref = placeReference(level, main, project, "full", "r_");
      main.parts.push(...ref.parts);
      main.wires.push(...ref.wires);
      problems.push(...everyCircuit(project).map((p) => `${level.id} reference · ${p}`));
    }
    expect(problems).toEqual([]);
  });
});
