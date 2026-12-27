import { describe, expect, it } from "vitest";
import type { Circuit, Project } from "../model/types";
import { partGeom } from "../model/library";
import { LEVELS, levelById, type Level } from "./levels";
import { buildLevelProject, chipIdFor, runLevel } from "./runner";
import { ghostModeFor, placeHint, placeReference } from "./solutions";
import { SKETCHES } from "./sketches";

/** Every earlier puzzle solved, so its chip is in the parts bar. */
const chips = new Map<string, Circuit>();
function earned(id: string): Circuit {
  const done = chips.get(id);
  if (done) return done;
  const level = levelById(id)!;
  const p = buildLevelProject(level);
  const main = p.circuits[p.main]!;
  const ref = placeReference(level, main, p, "full", "r_");
  const chip = { ...main, id: chipIdFor(id), isChip: true, parts: [...main.parts, ...ref.parts], wires: ref.wires };
  chips.set(id, chip);
  return chip;
}
function board(level: Level): { project: Project; main: Circuit } {
  const project = buildLevelProject(level);
  for (const id of level.chips) project.circuits[chipIdFor(id)] = earned(id);
  return { project, main: project.circuits[project.main]! };
}

describe("picture hints", () => {
  it.each(Object.keys(SKETCHES))("%s: the sketch solves the puzzle with parts the player has", (id) => {
    const level = levelById(id)!;
    const { project, main } = board(level);
    const g = placeHint(level, main, project, "full");
    for (const p of g.parts) {
      if (p.kind === "chip") expect(level.chips.map(chipIdFor), String(p.props.circuit)).toContain(p.props.circuit);
      else expect(level.allowed).toContain(p.kind);
    }
    expect(g.wires.length).toBe(SKETCHES[id]!.wires.length);
    main.parts.push(...g.parts);
    main.wires.push(...g.wires);
    const run = runLevel(level, project);
    expect(run.cases.filter((c) => !c.pass).slice(0, 2)).toEqual([]);
    expect(run.pass).toBe(true);
  });

  it.each(Object.keys(SKETCHES))("%s: rung 3 is a real step, and nothing overlaps", (id) => {
    const level = levelById(id)!;
    const { project, main } = board(level);
    const part = placeHint(level, main, project, "partial");
    const full = placeHint(level, main, project, "full");
    expect(part.parts.length).toBeGreaterThan(0);
    expect(part.parts.length).toBeLessThan(full.parts.length);
    const boxes = [...main.parts, ...full.parts].map((p) => ({ p, g: partGeom(p, project) }));
    for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1)) {
      const apart = a.p.x + a.g.w <= b.p.x || b.p.x + b.g.w <= a.p.x || a.p.y + a.g.h <= b.p.y || b.p.y + b.g.h <= a.p.y;
      expect(apart, `${a.p.id} covers ${b.p.id}`).toBe(true);
    }
  });

  it("every puzzle can show its last hint as a picture, except the guided chip-making steps", () => {
    const guided = ["chipit", "repeat4", "upgrade"];
    expect(LEVELS.filter((l) => !guided.includes(l.id) && ghostModeFor(l.id, 3) !== "full").map((l) => l.id)).toEqual([]);
  });
});

describe("placing the hint's parts", () => {
  it("leaves only the wires to draw, follows moved parts, and drops wires as they are made", () => {
    const level = levelById("full")!;
    const { project, main } = board(level);
    const drawn = placeHint(level, main, project, "full");
    main.parts.push(...drawn.parts.map((p) => ({ ...p, x: p.x + 3, y: p.y + 4 })));
    const left = placeHint(level, main, project, "full");
    expect(left.parts).toEqual([]);
    expect(left.wires.length).toBe(drawn.wires.length);
    const { id: _, ...first } = left.wires[0]!;
    main.wires.push({ id: "mine", ...first });
    expect(placeHint(level, main, project, "full").wires.length).toBe(drawn.wires.length - 1);
    main.parts = main.parts.filter((p) => p.id !== drawn.parts[1]!.id);
    const again = placeHint(level, main, project, "full").parts;
    expect(again).toEqual([{ ...drawn.parts[1]!, x: drawn.parts[1]!.x + 3, y: drawn.parts[1]!.y + 4 }]);
  });
});
