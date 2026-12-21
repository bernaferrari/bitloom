import { expect, it } from "vitest";
import { CPU_ORDER, control } from "../game/cpuLevels";
import { assemble } from "./asm";
import { gradeWords } from "./grade";
import { MiniBeta } from "./sim";
import { hasScope, pinExample, scopeExamples, traceExample } from "./scope";

it("uses the real CPU to trace every hardware lesson and matches control and ALU pins", () => {
  for (const id of CPU_ORDER) {
    expect(hasScope(id)).toBe(true);
    const examples = scopeExamples[id]!;
    expect(examples.length).toBeGreaterThan(0);
    for (const e of examples) {
      const frames = traceExample(e);
      expect(frames[e.start ?? 0]).toBeDefined();
      const prog = assemble(e.src);
      expect(prog.errors).toEqual([]);
      const m = new MiniBeta(prog.words, e.inputs).run();
      expect(m.starved).toBe(false);
      expect(m.steps).toBe(frames.length);
      expect(frames.at(-1)!.outputs).toEqual(m.outputs);
      for (const frame of frames) {
        expect(frame.pins).toEqual(control(frame.fields.op.opcode));
        if (frame.step.wrote && ["op", "opc"].includes(frame.fields.op.format))
          expect(frame.step.wrote.value).toBe(frame.y);
        expect(frame.registers[3]).toBe(0);
      }
    }
  }
  expect(hasScope("wire")).toBe(false);
});

it("lets players try the actual inputs behind each worked instruction", () => {
  const decode = traceExample(scopeExamples.decode![0]!);
  expect(pinExample("decode", decode[0]!)).toEqual({ OP: 8 });
  expect(pinExample("decode", decode[1]!)).toEqual({ OP: 11 });
  expect(decode[1]!.outputs).toEqual([7]);
  const arithmetic = traceExample(scopeExamples.alu8![0]!);
  expect(pinExample("alu8", arithmetic[2]!)).toEqual({ A: 5, B: 3, FN: 0 });
  expect(arithmetic[2]!.y).toBe(8);
  expect(arithmetic[3]!.y).toBe(6);
  expect(pinExample("alu8", arithmetic[4]!)).toBeUndefined();
  const loop = traceExample(scopeExamples.loops![0]!);
  expect(loop.filter((f) => f.pins.BNE).map((f) => f.pc)).toEqual([1, 1, 4]);
  expect(loop.at(-1)!.outputs).toEqual([3, 2, 1]);
  expect(traceExample(scopeExamples.memio![1]!).at(-1)!.outputs).toEqual([42]);
});
it("reports a missing HALT without executing blank program memory", () => {
  const { words } = assemble("IN(R0)\nOUT(R0)");
  const grade = gradeWords(words, { tests: [{ inputs: [7], expect: [7] }] });
  expect(grade.steps).toBe(2);
  expect(grade.pass).toBe(false);
  expect(grade.results[0]!.why).toContain("End with HALT");
  expect(new MiniBeta(words, [7]).run().finished).toBe(true);
  expect(new MiniBeta([]).finished).toBe(true);
});
