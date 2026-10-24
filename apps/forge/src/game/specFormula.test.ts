import { describe, expect, it } from "vitest";
import { levelById } from "./levels";
import { expressionOf, plainGoal, specFormulas } from "./specFormula";

const of = (id: string) => specFormulas(levelById(id)!);

describe("specFormulas", () => {
  it("states the first gates the way a datasheet does", () => {
    expect(of("wire")).toEqual(["Y = A"]);
    expect(of("not")).toEqual(["Y = ¬A"]);
    expect(of("and")).toEqual(["Y = A · B"]);
    expect(of("or")).toEqual(["Y = A + B"]);
    expect(of("nor")).toEqual(["Y = ¬(A + B)"]);
    expect(of("anotb")).toEqual(["Y = A · ¬B"]);
    expect(of("xor")).toEqual(["Y = A ⊕ B"]);
    expect(of("xnor")).toEqual(["Y = ¬(A ⊕ B)"]);
  });

  it("writes one line per output, derived from the truth table", () => {
    expect(of("half")).toEqual(["S = A ⊕ B", "C = A · B"]);
    expect(of("full")![0]).toBe("S = A ⊕ B ⊕ Cin");
    expect(of("full")![1]).toMatch(/^Cout = /);
    expect(of("demux")).toEqual(["Y0 = D · ¬S", "Y1 = D · S"]);
    expect(of("majority")).toEqual(["Y = A·B + A·C + B·C"]);
  });

  it("keeps fixed lines for bus puzzles and words for memory", () => {
    expect(of("adder4")).toEqual(["{C, S} = A + B"]);
    expect(of("latch")).toBeNull();
    expect(of("render")).toBeNull();
  });

  it("matches the checker on the fixed bus lines", () => {
    const fn = (id: string) => levelById(id)!.fn!;
    for (let a = 0; a < 16; a++)
      for (let b = 0; b < 16; b++) {
        expect(fn("adder4")([a, b])).toEqual([(a + b) & 15, (a + b) >> 4]);
        expect(fn("sub4")([a, b])).toEqual([(a - b) & 15]);
        expect(fn("eq4")([a, b])).toEqual([a === b ? 1 : 0]);
        expect(fn("lt4")([a, b])).toEqual([a < b ? 1 : 0]);
      }
    for (let x = 0; x < 16; x++) expect(fn("negate")([x])).toEqual([-x & 15]);
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) expect(fn("mul2")([a, b])).toEqual([a * b]);
    for (let s = 0; s < 2; s++) expect(fn("mux4")([3, 9, s])).toEqual([s ? 9 : 3]);
  });

  it("finds NAND as a negated product", () => {
    expect(expressionOf([true, true, true, false], ["A", "B"])).toBe("¬(A · B)");
  });

  it("strips a formula already stated in the goal", () => {
    expect(plainGoal("Y = A AND B: 1 only when both are 1.")).toBe("1 only when both are 1.");
    expect(plainGoal("Pack all seven gates into one chip.")).toBe("Pack all seven gates into one chip.");
  });
});
