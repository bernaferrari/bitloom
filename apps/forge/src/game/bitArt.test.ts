// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { getProgress, saveProgress } from "../state/storage";
import { levelById } from "./levels";
import { buildLevelProject } from "./runner";
import { placeReference } from "./solutions";
import {
  artHardware,
  initialSockets,
  ops,
  paint,
  plates,
  readArt,
  saveArt,
  suggest,
} from "./bitArt";

afterEach(() => localStorage.clear());

it("starts every picture unsolved and guides any starting row to a solution", () => {
  for (const [index, p] of plates.entries()) {
    for (const layer of [p.target, ...p.layers]) expect(layer).toHaveLength(64);
    expect(paint(p, initialSockets(index)).won).toBe(false);
    for (let i = 0; i < 4 ** (p.layers.length - 1); i++) {
      const row = initialSockets(index).map((_, n) => ops[(i >> (n * 2)) & 3]!);
      for (let n = 0; n < row.length && !paint(p, row).won; n++) {
        const hint = suggest(p, row)!;
        row[hint.index] = hint.op;
      }
      expect(paint(p, row).won).toBe(true);
    }
  }
});
it("checks installed circuits against every input combination", () => {
  for (const id of ops) {
    const level = levelById(id)!;
    const project = buildLevelProject(level);
    const main = project.circuits[project.main]!;
    const built = placeReference(level, main, project, "full", "player_");
    main.parts.push(...built.parts);
    main.wires.push(...built.wires);
    saveProgress(id, {
      best: built.parts.length,
      main: project.main,
      circuits: project.circuits,
      solvedAt: 100,
    });
  }
  const progress = getProgress();
  expect([...artHardware(progress).installed]).toEqual(ops);
  const broken = getProgress();
  const and = broken.and!;
  and.circuits[and.main]!.wires = [];
  expect(artHardware(broken).installed.has("and")).toBe(false);
});
it("restores drafts separately from validated wins and tolerates corrupt saves", () => {
  const save = readArt();
  save.wins[0] = ["and"];
  save.wins[1] = ["and"];
  save.index = 2;
  saveArt(save);
  expect(readArt().wins.slice(0, 2)).toEqual([["and"], null]);
  expect(readArt().index).toBe(2);
  localStorage.setItem("logigood:bit-art:v1", "{");
  expect(readArt().index).toBe(0);
});
