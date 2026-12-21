import { describe, expect, it } from "vitest";
import { assemble } from "./asm";
import { disassemble, encode, OPS } from "./isa";
import { MiniBeta } from "./sim";

const run = (src: string, inputs: number[] = []) => {
  const p = assemble(src);
  expect(p.errors).toEqual([]);
  return new MiniBeta(p.words, inputs).run();
};

describe("Mini-Beta", () => {
  it("counts down and halts", () => {
    const m = run(`
      LDI(3, R0)
loop: OUT(R0)
      ADDC(R0, 255, R0)   | minus one
      BNE(R0, loop)
      HALT()`);
    expect(m.outputs).toEqual([3, 2, 1]);
    expect(m.halted).toBe(true);
  });

  it("sums inputs until a 0 arrives", () => {
    const m = run(
      `
      LDI(0, R1)
next: IN(R0)
      BEQ(R0, done)
      ADD(R1, R0, R1)
      BR(next)
done: OUT(R1)
      HALT()`,
      [5, 7, 30, 0],
    );
    expect(m.outputs).toEqual([42]);
  });

  it("multiplies by repeated addition", () => {
    const m = run(
      `
      IN(R0)
      IN(R1)
      LDI(0, R2)
loop: BEQ(R1, done)
      ADD(R2, R0, R2)
      ADDC(R1, -1, R1)
      BR(loop)
done: OUT(R2)
      HALT()`,
      [6, 7],
    );
    expect(m.outputs).toEqual([42]);
  });

  it("R3 always reads zero and ignores writes", () => {
    const m = run(`
      LDI(9, R3)
      OUT(R3)
      HALT()`);
    expect(m.outputs).toEqual([0]);
  });

  it("calls and returns with JMP through a link register, like the Beta", () => {
    const m = run(
      `
      IN(R0)
      BR(double, R2)       | R2 = return address
      OUT(R0)
      HALT()
double: ADD(R0, R0, R0)
      JMP(R2)`,
      [21],
    );
    expect(m.outputs).toEqual([42]);
  });

  it("stores and loads memory", () => {
    const m = run(`
      LDI(77, R0)
      ST(R0, 10, R3)
      LD(R3, 10, R1)
      OUT(R1)
      HALT()`);
    expect(m.outputs).toEqual([77]);
  });

  it("explains mistakes in plain words, with line numbers", () => {
    const p = assemble(`ADD(R0, R1)\nFOO(R1)\nADDC(R0, 999, R1)\nBEQ(R0, nowhere)\nadd R0`);
    const msgs = p.errors.map((e) => `${e.line}: ${e.message}`);
    expect(msgs.some((m) => m.startsWith("1:") && m.includes("takes 3"))).toBe(true);
    expect(msgs.some((m) => m.startsWith("2:") && m.includes("Unknown"))).toBe(true);
    expect(msgs.some((m) => m.startsWith("3:") && m.includes("8 bits"))).toBe(true);
    expect(msgs.some((m) => m.startsWith("4:") && m.includes("label"))).toBe(true);
    expect(msgs.some((m) => m.startsWith("5:"))).toBe(true);
  });

  it("disassembles every opcode", () => {
    for (const op of OPS) expect(disassemble(encode(op.opcode, 1, 2, 3))).toContain(op.name);
  });

  it("stops instead of hanging when a program runs forever without halting", () => {
    const m = run(`loop: ADDC(R0, 1, R0)\nBR(loop)`);
    expect(m.halted).toBe(false);
    expect(m.steps).toBe(10_000);
  });
});

import { PUZZLES } from "./puzzles";
import { gradeProgram } from "./grade";

describe("Mini-Beta puzzles", () => {
  for (const p of PUZZLES)
    it(`${p.id}: the reference solution passes and sets an honest par`, () => {
      const g = gradeProgram(p.reference, p);
      expect(g.pass, JSON.stringify(g.results.filter((r) => !r.pass))).toBe(true);
      expect(g.size).toBeLessThanOrEqual(p.par.size);
      expect(g.steps).toBeLessThanOrEqual(p.par.steps);
    });
  it("requires the helper to perform work and return via R2 for each value", () => {
    const puzzle = PUZZLES.find((p) => p.id === "double-call")!;
    const empty = puzzle.reference.replace("double: ADD(R0, R0, R0)", "double:").replace("OUT(R0)", "ADD(R0, R0, R0)\nOUT(R0)");
    const wrongRegister = puzzle.reference.replaceAll("R2", "R1");
    for (const source of [empty, wrongRegister]) {
      const grade = gradeProgram(source, puzzle);
      expect(grade.results[0]?.got).toEqual([2, 4, 42]);
      expect(grade.results[0]?.why).toContain("JMP(R2)");
      expect(grade.results[1]?.pass).toBe(true);
    }
    const alternate = puzzle.reference.replace("ADD(R0, R0, R0)", "ADD(R0, R0, R1)").replace("OUT(R0)", "OUT(R1)");
    expect(gradeProgram(alternate, puzzle).pass).toBe(true);
  });
  it("puzzle ids are unique", () => expect(new Set(PUZZLES.map((p) => p.id)).size).toBe(PUZZLES.length));
});
