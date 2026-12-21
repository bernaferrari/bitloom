// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { checkChallenge, storedChallenge } from "../state/share";
import { initialSockets, paint, plates, suggest, type Op, type Plate } from "./bitArt";
import { artGoal, artPlate, buildArtCircuit, matchesArtGoal, pixelRow } from "./bitArtCircuit";
import { drawingCode, firstDrawing, splitDrawing } from "./bitArtMaker";

afterEach(() => localStorage.clear());
function solved(plate: Plate, start: Op[]) {
  const row = start.slice();
  for (let n = 0; n < row.length; n++) {
    const next = suggest(plate, row);
    if (!next) break;
    row[next.index] = next.op;
  }
  return row;
}
function verify(plate: Plate, start: Op[], code: string) {
  const answer = solved(plate, start);
  const goal = artGoal(plate, answer, code)!;
  expect(matchesArtGoal(code, goal)).toBe(true);
  expect(artPlate(code)).toEqual(plate);
  for (const row of [start, answer]) {
    const board = buildArtCircuit(row, "Bit Art");
    const actual = checkChallenge(goal, board);
    const target = paint(plate, row);
    expect(actual.pass).toBe(target.won);
    expect(plate.target.map((_, i) => actual.cases[pixelRow(plate, i)]!.got.Y)).toEqual(
      target.output,
    );
    expect(plate.target.map((_, i) => actual.cases[pixelRow(plate, i)]!.expected.Y)).toEqual(
      plate.target,
    );
    expect(board.circuits[board.main]!.parts.filter((part) => part.kind === "not")).toHaveLength(
      row.filter((op) => op === "anotb").length,
    );
  }
}

it("expands every collected picture into a circuit that reproduces all 64 pixels", () => {
  plates.forEach((plate, index) => verify(plate, initialSockets(index), "gallery:" + (index + 1)));
});

it("offers an editor goal from the start for every custom depth", () => {
  for (let depth = 1; depth <= 4; depth++) {
    const drawing = { ...firstDrawing, depth };
    const code = drawingCode(drawing)!;
    const { plate, start } = splitDrawing(drawing);
    const goal = artGoal(plate, start, code)!;
    expect(goal.rows).toHaveLength(2 ** (depth + 1));
    verify(plate, start, code);
  }
});

it("only fills unseen combinations of hand-authored pictures after a solution", () => {
  const plate = plates[2]!;
  expect(artGoal(plate, ["and"], "gallery:3")).toBeUndefined();
  expect(artGoal(plate, ["xor"], "gallery:3")!.rows).not.toEqual(
    artGoal(plate, ["anotb"], "gallery:3")!.rows,
  );
});

it("drops missing, mismatched or malformed art without invalidating the actual truth table", () => {
  const goal = artGoal(plates[0]!, ["and"], "gallery:1")!;
  const { artCode, ...plain } = goal;
  const read = (id: string, data: unknown) => {
    localStorage.setItem("forge:challenge:" + id, JSON.stringify(data));
    return storedChallenge(id);
  };
  expect(read("art", goal)).toEqual(goal);
  expect(read("old", plain)).toEqual(plain);
  expect(read("corrupt", { ...goal, artCode: "BA1-1234" })).toEqual(plain);
  expect(read("different", { ...goal, artCode: "gallery:2" })).toEqual(plain);
  expect(matchesArtGoal(artCode!, { ...goal, inputs: [...goal.inputs].reverse() })).toBe(false);
});
