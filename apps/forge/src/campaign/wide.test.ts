import { describe, expect, it } from "vitest";
import { completedPath } from "./exampleComputer";
import { makeExaminer, reusableChips } from "./checks";
import { buildWide, checkWide, correctChain, expected32, isChain } from "./wide";
import { changeCircuit, kits } from "./hardware";
describe("32-bit carry chain", () => {
  const p = completedPath();
  it("makes working wide chips reusable and withholds a bypassed carry chain", () => {
    const exam = makeExaminer()(p);
    const processor = { chain: [...correctChain] as string[], source: "", explanation: "" };
    const path = { ...p, computerPath: { ...p.computerPath, processor } };
    expect(reusableChips(path, exam).wide?.name).toBe("ADD32");
    processor.chain[2] = "cin";
    const chips = reusableChips(path, exam);
    expect(chips.wide).toBeUndefined();
    expect(chips.word).toBe(p.circuits.word);
  });
  it("uses the student's adder for both flags across word boundaries", () => {
    const w = buildWide(p, correctChain);
    expect(w.circuits.full).toBe(p.circuits.full);
    expect(checkWide(w).first).toBeUndefined();
    expect(expected32(0x7fffffff, 0, 1)).toEqual({ Sum: 0x80000000, Carry: 0, Overflow: 1 });
    expect(expected32(0xffffffff, 1, 0)).toEqual({ Sum: 0, Carry: 1, Overflow: 0 });
    expect(expected32(0x80000000, 0x80000000, 0)).toEqual({ Sum: 0, Carry: 1, Overflow: 1 });
  });
  it("detects a bypass at each carry tap and a damaged subchip", () => {
    for (let i = 0; i < 8; i++) {
      const chain = correctChain.map((v, n) => (n === i ? (i === 0 ? "" : "cin") : v));
      expect(checkWide(buildWide(p, chain)).pass).toBe(false);
    }
    expect(checkWide(buildWide(changeCircuit(p, kits.not.circuit), correctChain)).pass).toBe(false);
    expect(isChain(["s0", ...correctChain.slice(1)])).toBe(false);
  });
});
