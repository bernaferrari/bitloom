import { alu, control, CPU_LEVELS } from "../game/cpuLevels";
import { assemble } from "./asm";
import { decode } from "./isa";
import { MiniBeta } from "./sim";

interface Example {
  name: string;
  src: string;
  inputs?: number[];
  start?: number;
}
const seven: Example = { name: "LDI → OUT", src: "LDI(7, R0)\nOUT(R0)" };
const add: Example = {
  name: "ADD → XOR",
  src: "LDI(5, R0)\nLDI(3, R1)\nADD(R0, R1, R2)\nXOR(R0, R1, R2)\nOUT(R2)",
  start: 2,
};
const zero: Example = { name: "R3 = 0", src: "LDI(9, R3)\nOUT(R3)\nADDC(R3, 4, R0)\nOUT(R0)" };
const jump: Example = {
  name: "JMP → OUT",
  src: "LDI(3, R0)\nJMP(R0)\nLDI(5, R0)\nOUT(R0)\nHALT()",
  start: 1,
};
const count: Example = {
  name: "BNE · 3 → 2 → 1",
  src: "LDI(3, R0)\nloop: OUT(R0)\nADDC(R0, -1, R0)\nBNE(R0, loop)\nHALT()",
};
const echo: Example = { name: "IN → OUT", src: "IN(R0)\nOUT(R0)\nHALT()", inputs: [7] };
const memory: Example = {
  name: "RAM[10]",
  src: "IN(R0)\nST(R0, 10, R3)\nLD(R3, 10, R1)\nOUT(R1)\nHALT()",
  inputs: [42],
};
const sum: Example = { name: "ADDC · 5 + 3", src: "LDI(5, R0)\nADDC(R0, 3, R1)\nOUT(R1)\nOUT(R0)" };
const rotate: Example = {
  name: "SHL → SHR",
  src: "LDI(5, R0)\nLDI(2, R1)\nSHL(R0, R1, R2)\nSHR(R2, R1, R2)\nOUT(R2)",
  start: 2,
};
export const scopeExamples: Record<string, Example[]> = {
  decode: [seven, add, echo, count, memory, jump, rotate],
  alu8: [add, rotate, sum],
  regfile8: [zero, add, seven],
  pc8: [count, jump, seven],
  breath: [seven, sum, zero],
  loops: [count, seven],
  memio: [echo, memory, count],
  minibeta: [add, jump, rotate, echo, memory, count],
};

export function traceExample(sample: Example) {
  const { words, lines } = assemble(sample.src);
  const machine = new MiniBeta(words, sample.inputs);
  const frames = [];
  while (machine.pc < words.length && !machine.halted && !machine.starved && machine.steps < 128) {
    const word = words[machine.pc]!;
    const fields = decode(word);
    const { op, ra, rb, rc, lit } = fields;
    const pins = control(op.opcode);
    const prior = Array.from(machine.regs);
    const a = prior[ra]!;
    const b = pins.BSEL ? lit : prior[pins.RA2SEL ? rc : rb]!;
    const y = alu(a, b, pins.ALUFN);
    const step = machine.step();
    const instruction = sample.src.split("\n")[lines[step.pc]! - 1]!.replace(/^\w+:\s*/, "");
    frames.push({
      instruction,
      step,
      fields,
      pins,
      prior,
      a,
      b,
      y,
      registers: Array.from(machine.regs),
      pc: machine.pc,
      lines,
      outputs: [...machine.outputs],
    });
  }
  return frames;
}
export type ScopeFrame = ReturnType<typeof traceExample>[number];

export function pinExample(levelId: string, frame: ScopeFrame): Record<string, number> | undefined {
  if (levelId === "decode") return { OP: frame.fields.op.opcode };
  if (levelId === "alu8" && ["op", "opc"].includes(frame.fields.op.format))
    return { A: frame.a, B: frame.b, FN: frame.pins.ALUFN };
}

// Small demos use the same level controls and pin calculations as each puzzle.
export function hasScope(id: string) {
  return Object.hasOwn(CPU_LEVELS, id) && Object.hasOwn(scopeExamples, id);
}
