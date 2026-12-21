import { describe, expect, it } from "vitest";
import { levelById } from "../game/levels";
import { buildLevelProject, chipIdFor, runLevel } from "../game/runner";
import { placeReference } from "../game/solutions";
import { earnedLayout, usesEarnedLayout, type EarnedLesson } from "./earnedLayout";
import { partGeom } from "./library";
import type { Project } from "./types";

function boardFor(id: EarnedLesson) {
  const level = levelById(id)!;
  const project = buildLevelProject(level);
  for (const dep of level.chips) {
    const previous = levelById(dep)!;
    const p = buildLevelProject(previous);
    const main = p.circuits[p.main]!;
    const ref = placeReference(previous, main, p, "full", "my_");
    main.parts.push(...ref.parts);
    main.wires.push(...ref.wires);
    const chip = chipIdFor(dep);
    project.circuits[chip] = { ...main, isChip: true, id: chip };
  }
  return project;
}

const finish = {
  half: ["xor.Y S", "and.Y C"],
  full: ["first.S second.A", "first.C join.A", "second.C join.B"],
  adder4: ["f0.Cout f1.Cin", "f1.Cout f2.Cin", "f2.Cout f3.Cin", "f3.Cout C"],
  dec2: [
    "high.Y0 d0.A",
    "low.Y0 d0.B",
    "high.Y0 d1.A",
    "low.Y1 d1.B",
    "high.Y1 d2.A",
    "low.Y0 d2.B",
    "high.Y1 d3.A",
    "low.Y1 d3.B",
  ],
  mux: ["invert.Y left.B", "S right.B"],
  flipflop: ["invert.Y first.E", "CLK second.E"],
  reg1: ["store.Q choose.A", "D choose.B"],
} satisfies Record<EarnedLesson, string[]>;

function complete(project: Project, id: EarnedLesson) {
  const board = project.circuits[project.main]!;
  function pin(key: string, io: string) {
    const [name, label] = key.split(".");
    return label ? { part: "earned_" + name, pin: "io_" + label } : { part: "io_" + name, pin: io };
  }
  for (const link of finish[id]) {
    const [a, b] = link.split(" ");
    board.wires.push({ id: "player_" + board.wires.length, from: pin(a, "o"), to: pin(b, "i") });
  }
}

describe("earned chip assembly", () => {
  it.each(Object.keys(finish) as EarnedLesson[])(
    "%s needs the player's wiring to pass the real level",
    (id) => {
      const level = levelById(id)!;
      const project = boardFor(id);
      const before = project.circuits[project.main]!;
      const board = earnedLayout(level, project)!;
      expect(board).toBeDefined();
      expect(usesEarnedLayout(before)).toBe(false);
      expect(usesEarnedLayout(board)).toBe(true);
      project.circuits[project.main] = board;
      expect(earnedLayout(level, project)).toBeUndefined();
      for (const [i, part] of board.parts.entries()) {
        const a = partGeom(part, project);
        for (const other of board.parts.slice(i + 1)) {
          const b = partGeom(other, project);
          expect(
            part.x + a.w < other.x ||
              other.x + b.w < part.x ||
              part.y + a.h < other.y ||
              other.y + b.h < part.y,
          ).toBe(true);
        }
      }
      expect(runLevel(level, project).pass).toBe(false);
      project.circuits[project.main] = { ...board, wires: [...board.wires] };
      complete(project, id);
      expect(runLevel(level, project).pass).toBe(true);
    },
  );

  it("runs all 256 input pairs through four copies of the player's nested full adder", () => {
    const chips: Project["circuits"] = {};
    for (const id of ["half", "full", "adder4"] as const) {
      const project = boardFor(id);
      Object.assign(project.circuits, chips);
      const level = levelById(id)!;
      const board = earnedLayout(level, project)!;
      project.circuits[project.main] = board;
      complete(project, id);
      const result = runLevel(level, project);
      expect(result.pass).toBe(true);
      if (id === "adder4") expect(result.cases).toHaveLength(256);
      const chip = chipIdFor(id);
      chips[chip] = { ...board, id: chip, isChip: true };
    }
  });

  it("requires an actual earned chip, its permission, and a pristine board", () => {
    const level = levelById("half")!;
    const project = boardFor("half");
    expect(earnedLayout({ ...level, chips: ["xor"] }, project)).toBeUndefined();
    const board = project.circuits[project.main]!;
    board.notes.push({ id: "note", x: 0, y: 0, text: "keep", color: "#000" });
    expect(earnedLayout(level, project)).toBeUndefined();
    board.notes = [];
    delete project.circuits[chipIdFor("xor")];
    expect(earnedLayout(level, project)).toBeUndefined();
  });
});
