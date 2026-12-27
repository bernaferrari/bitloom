import type { Circuit, Project } from "../model/types";
import { describe, expect, it } from "vitest";
import { nextHintStep } from "./hintSteps";
import { levelById, LEVELS, type Level } from "./levels";
import { buildLevelProject, chipIdFor, runLevel } from "./runner";
import { ghostModeFor, placeHint, placeReference } from "./solutions";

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

const ids = LEVELS.filter((l) => ghostModeFor(l.id, 3) === "full" && !l.frame && !l.cpu).map((l) => l.id);

describe("a picture hint, one move at a time", () => {
  it.each(ids)("%s: following every step solves the puzzle, with the player's own parts", (id) => {
    const level = levelById(id)!;
    const { project, main } = board(level);
    const { total } = placeHint(level, main, project, "full");
    for (let n = 0; n <= total; n++) {
      const left = placeHint(level, main, project, "full");
      const step = nextHintStep(main.parts, left.parts, left.wires);
      if (!step) break;
      // Every step is one move, and the count goes down by one each time.
      expect(total - left.parts.length - left.wires.length).toBe(n);
      if (step.kind === "part") main.parts.push({ ...step.part, id: `own${n}` });
      else main.wires.push({ ...step.wire, id: `w${n}` });
    }
    expect(main.wires.length).toBeGreaterThan(0);
    expect(runLevel(level, project).pass).toBe(true);
  });
});
