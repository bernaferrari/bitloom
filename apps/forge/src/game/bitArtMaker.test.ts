// @vitest-environment jsdom
import { afterEach, expect, it } from "vitest";
import { ops, paint, suggest } from "./bitArt";
import {
  drawingCode,
  firstDrawing,
  fromDrawingCode,
  playDrawing,
  readDrawing,
  readShelf,
  saveDrawing,
  saveShelf,
  splitDrawing,
} from "./bitArtMaker";

afterEach(() => localStorage.clear());

it("round-trips all pixel counts and depths with exactly one solution needing every slot", () => {
  for (let depth = 1; depth <= 4; depth++) {
    for (let lit = 1; lit < 64; lit++) {
      const d = { pixels: Array.from({ length: 64 }, (_, i) => Number(i < lit)), seed: lit, depth };
      const code = drawingCode(d)!;
      expect(code).toHaveLength(23);
      expect(fromDrawingCode(code)).toEqual(d);
      const { plate, start } = splitDrawing(d);
      expect(splitDrawing(fromDrawingCode(code)!)).toEqual({ plate, start });
      const patterns = plate.target.map((_, i) => plate.layers.map((layer) => layer[i]).join(""));
      expect(new Set(patterns).size).toBe(2 ** (depth + 1));
      const solutions = Array.from({ length: 4 ** depth }, (_, i) =>
        start.map((_, k) => ops[(i >> (k * 2)) & 3]!),
      ).filter((row) => paint(plate, row).won);
      expect(solutions).toHaveLength(1);
      expect(start.every((op, i) => solutions[0]![i] !== op)).toBe(true);
    }
  }
});
it("keeps previously shared BA1 pictures playable", () => {
  const code = drawingCode(firstDrawing)!;
  const { plate, start } = splitDrawing(firstDrawing);
  expect({
    code,
    start,
    layers: plate.layers.map((bits) => BigInt("0b" + bits.join("")).toString(16)),
  }).toMatchInlineSnapshot(`
    {
      "code": "BA1-89K7-XZX5-ZXD3-RG10",
      "layers": [
        "2663e3f150fafcf",
        "e2e6fcfcf0f0f0f0",
        "5e7e7effa5ff5a3c",
      ],
      "start": [
        "and",
        "xor",
      ],
    }
  `);
});
it("tolerates spacing and case but rejects typos, empty pictures and invalid settings", () => {
  const code = drawingCode(firstDrawing)!;
  expect(fromDrawingCode("  " + code.toLowerCase().replaceAll("-", " ") + "\n")).toEqual(
    firstDrawing,
  );
  expect(fromDrawingCode("BA2" + code.slice(3))).toBeUndefined();
  for (const d of [0, 1, 2])
    expect(
      drawingCode({ ...firstDrawing, pixels: Array.from({ length: 64 }, () => d) }),
    ).toBeUndefined();
  for (const depth of [0, 5, 3.4, NaN])
    expect(drawingCode({ ...firstDrawing, depth })).toBeUndefined();
  for (let i = 4; i < code.length; i++) {
    if (code[i] === "-") continue;
    const typo = code.slice(0, i) + (code[i] === "8" ? "9" : "8") + code.slice(i + 1);
    expect(fromDrawingCode(typo)).toBeUndefined();
  }
  for (const bad of ["", null, {}, 123, "BA1-" + "/".repeat(16), code.repeat(100)])
    expect(fromDrawingCode(bad)).toBeUndefined();
});
it("keeps blank drafts, resumed games and replays independent, including across reloads", () => {
  const draft = { ...firstDrawing, pixels: Array<number>(64).fill(0) };
  saveDrawing(draft);
  let shelf = playDrawing(readShelf(), firstDrawing);
  const { start, plate } = splitDrawing(firstDrawing);
  const hint = suggest(plate, start)!;
  shelf.recent[0]!.row[hint.index] = hint.op;
  const partial = shelf.recent[0]!.row;
  shelf = playDrawing(shelf, { ...firstDrawing, seed: 1 });
  saveShelf(shelf);
  const resumed = playDrawing(readShelf(), firstDrawing);
  expect(resumed.recent[0]!.row).toEqual(partial);
  expect(resumed.recent[0]!.row).not.toEqual(start);
  expect(playDrawing(resumed, firstDrawing, true).recent[0]!.row).toEqual(start);
  expect(readDrawing()).toEqual(draft);
  for (let seed = 2; seed < 20; seed++) shelf = playDrawing(shelf, { ...firstDrawing, seed });
  expect(shelf.recent).toHaveLength(8);
  localStorage.setItem(
    "logigood:bit-art:recent:1",
    JSON.stringify({
      playing: true,
      recent: [null, { code: "bad" }, { code: drawingCode(firstDrawing), row: [{}, 5] }],
    }),
  );
  expect(readShelf()).toEqual({
    playing: false,
    recent: [{ row: start, code: drawingCode(firstDrawing), won: false }],
  });
});
