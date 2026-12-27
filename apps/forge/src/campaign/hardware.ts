import type { Circuit, Part, PinRef, Project, Wire } from "../model/types";
import { PATH_ID, stageName, stages, type PathProject, type Stage } from "./path";

export const firstProgram = "ADD 3\nADD 4\nXOR 1\nADD 3\nADD 7\nXOR 5\nADD 2\nXOR 8";
export function assemble(source: string) {
  const words: number[] = [];
  const lines = source.split("\n");
  for (const [index, line] of lines.entries()) {
    const code = line.split("#")[0]!.trim();
    if (!code) continue;
    const match = /^(ADD|XOR)\s+(\d{1,2})$/i.exec(code);
    if (!match || Number(match[2]) > 15 || words.length >= 8) return { error: index + 1 } as const;
    words.push((match[1]!.toUpperCase() === "XOR" ? 16 : 0) + Number(match[2]));
  }
  if (!words.length) return { error: 1 } as const;
  while (words.length < 8) words.push(0);
  return { words, data: words.map((n) => n.toString(16).padStart(2, "0")).join(" ") } as const;
}

export const address = (pin: PinRef) => pin.part + "." + pin.pin;
export function ref(path: string): PinRef {
  const [part, pin] = path.split(".");
  return { part: part!, pin: pin! };
}
export function wire(from: string, to: string): Wire {
  return { id: "lead_" + to.replace(".", "_"), from: ref(from), to: ref(to) };
}

// Each kit supplies the physical interface and a few fixed harness wires.
// Reference leads are used by hints and tests only. Checking runs the actual netlist.
function kit(id: Stage) {
  const circuit: Circuit = {
    id,
    name: stageName(id),
    parts: [],
    wires: [],
    notes: [],
    isChip: id !== "computer",
  };
  const leads: Wire[] = [];
  function part(
    key: string,
    kind: string,
    label: string,
    x: number,
    y: number,
    props: Part["props"] = {},
  ) {
    circuit.parts.push({ id: key, kind, label, x, y, rot: 0, props });
  }
  function input(key: string, label: string, y: number, bits = 1) {
    part(key, bits === 1 ? "switch" : "number", label, 0, y, { bits });
  }
  function output(key: string, label: string, x: number, y: number, bits = 1) {
    part(key, "probe", label, x, y, { bits });
  }
  function chip(key: string, source: Stage, label: string, x: number, y: number) {
    part(key, "chip", label, x, y, { circuit: source });
  }
  const fixed = (a: string, b: string) => circuit.wires.push(wire(a, b));
  const lead = (a: string, b: string) => leads.push(wire(a, b));
  switch (id) {
    case "not":
      input("a", "A", 14);
      part("gate", "nand", "NAND", 24, 14);
      output("y", "Y", 48, 14);
      fixed("a.o", "gate.i0");
      fixed("gate.o", "y.i");
      lead("a.o", "gate.i1");
      break;
    case "and":
      input("a", "A", 6);
      input("b", "B", 22);
      part("gate", "nand", "NAND", 19, 14);
      chip("invert", "not", "NOT", 38, 14);
      output("y", "Y", 57, 14);
      lead("a.o", "gate.i0");
      lead("b.o", "gate.i1");
      lead("gate.o", "invert.a");
      lead("invert.y", "y.i");
      break;
    case "half":
      input("a", "A", 5);
      input("b", "B", 23);
      part("xor", "xor", "XOR", 24, 5);
      chip("both", "and", "AND", 24, 23);
      output("sum", "Sum", 48, 5);
      output("carry", "Carry", 48, 23);
      lead("a.o", "xor.i0");
      lead("b.o", "xor.i1");
      lead("xor.o", "sum.i");
      lead("a.o", "both.a");
      lead("b.o", "both.b");
      lead("both.y", "carry.i");
      break;
    case "full":
      input("a", "A", 3);
      input("b", "B", 15);
      input("cin", "Cin", 29);
      chip("first", "half", "Half 1", 19, 8);
      chip("second", "half", "Half 2", 38, 10);
      part("either", "or", "OR", 38, 29);
      output("sum", "Sum", 57, 8);
      output("carry", "Carry", 57, 29);
      lead("a.o", "first.a");
      lead("b.o", "first.b");
      lead("first.sum", "second.a");
      lead("cin.o", "second.b");
      lead("second.sum", "sum.i");
      lead("first.carry", "either.i0");
      lead("second.carry", "either.i1");
      lead("either.o", "carry.i");
      break;
    case "word":
      input("a", "A", 8, 4);
      input("b", "B", 30, 4);
      part("left", "split", "A bits", 17, 8, { bits: 4 });
      part("right", "split", "B bits", 17, 30, { bits: 4 });
      fixed("a.o", "left.i");
      fixed("b.o", "right.i");
      part("zero", "const", "Zero", 0, 45, { bits: 1, value: 0 });
      part("pack", "merge", "Sum bits", 54, 9, { bits: 4 });
      part("flags", "xor", "Overflow", 54, 40);
      output("sum", "Sum", 72, 9, 4);
      output("carry", "Carry", 72, 25);
      output("v", "Overflow", 72, 40);
      for (let i = 0; i < 4; i++) {
        chip("cell" + i, "full", "Bit " + i, 36, i * 17 + 3);
        fixed("left.b" + i, "cell" + i + ".a");
        fixed("right.b" + i, "cell" + i + ".b");
        fixed("cell" + i + ".sum", "pack.b" + i);
        lead(i ? "cell" + (i - 1) + ".carry" : "zero.o", "cell" + i + ".cin");
      }
      fixed("pack.o", "sum.i");
      fixed("cell2.carry", "flags.i0");
      fixed("cell3.carry", "flags.i1");
      fixed("flags.o", "v.i");
      lead("cell3.carry", "carry.i");
      break;
    case "alu":
      input("a", "A", 5, 4);
      input("b", "B", 20, 4);
      input("op", "XOR?", 35);
      chip("add", "word", "ADD4", 21, 7);
      part("logic", "xor", "XOR", 21, 26, { bits: 4 });
      part("choose", "mux", "Select", 42, 16, { bits: 4, sel: 1 });
      output("result", "Result", 62, 16, 4);
      for (const key of ["a", "b"]) {
        fixed(key + ".o", "add." + key);
        fixed(key + ".o", "logic." + (key === "a" ? "i0" : "i1"));
      }
      lead("add.sum", "choose.d0");
      lead("logic.o", "choose.d1");
      lead("op.o", "choose.s");
      lead("choose.o", "result.i");
      break;
    case "cpu":
      input("data", "Operand", 6, 4);
      input("op", "XOR?", 19);
      input("clk", "Clock", 32);
      chip("alu", "alu", "ALU", 21, 12);
      part("acc", "reg", "Accumulator", 41, 12, { bits: 4 });
      output("out", "Value", 61, 12, 4);
      lead("acc.q", "alu.a");
      lead("data.o", "alu.b");
      lead("op.o", "alu.op");
      lead("alu.result", "acc.d");
      lead("clk.o", "acc.clk");
      lead("acc.q", "out.i");
      break;
    case "pipeline":
      input("data", "Operand", 5, 4);
      input("op", "XOR?", 21);
      input("clk", "Clock", 35);
      part("operand", "reg", "Operand", 20, 5, { bits: 4 });
      part("opcode", "reg", "Opcode", 20, 21, { bits: 1 });
      chip("cpu", "cpu", "CPU", 40, 12);
      output("out", "Value", 60, 12, 4);
      for (const [key, pin] of [
        ["operand", "data"],
        ["opcode", "op"],
      ] as const) {
        fixed(pin + ".o", key + ".d");
        lead("clk.o", key + ".clk");
        lead(key + ".q", "cpu." + pin);
      }
      lead("clk.o", "cpu.clk");
      fixed("cpu.out", "out.i");
      break;
    case "computer":
      part("clock", "clock", "Clock", 0, 29);
      part("pc", "counter", "PC", 0, 6, { bits: 3 });
      part("rom", "rom", "Program", 18, 6, {
        addr: 3,
        bits: 5,
        data: assemble(firstProgram).data!,
      });
      part("fields", "split", "Decode", 36, 8, { bits: 5 });
      part("pack", "merge", "Operand", 54, 8, { bits: 4 });
      chip("pipe", "pipeline", "Pipeline", 72, 16);
      output("out", "Value", 90, 16, 4);
      fixed("rom.q", "fields.i");
      for (let i = 0; i < 4; i++) fixed("fields.b" + i, "pack.b" + i);
      lead("clock.o", "pc.clk");
      lead("pc.q", "rom.a");
      lead("pack.o", "pipe.data");
      lead("fields.b4", "pipe.op");
      lead("clock.o", "pipe.clk");
      lead("pipe.out", "out.i");
      break;
  }
  return { circuit, leads };
}
export const kits = Object.fromEntries(stages.map((id) => [id, kit(id)])) as Record<
  Stage,
  ReturnType<typeof kit>
>;
export function newPath(): PathProject {
  return {
    id: PATH_ID,
    name: "My computer",
    updatedAt: Date.now(),
    main: "not",
    circuits: { not: kits.not.circuit },
    computerPath: { version: 1, current: "not", program: firstProgram, hints: {} },
  };
}
export function changeCircuit(project: PathProject, circuit: Circuit): PathProject {
  return {
    ...project,
    circuits: { ...project.circuits, [circuit.id]: circuit },
    computerPath: { ...project.computerPath, finished: false },
  };
}
export function loadProgram(project: PathProject, data: string) {
  const computer = project.circuits.computer!;
  return changeCircuit(project, {
    ...computer,
    parts: computer.parts.map((p) => (p.id === "rom" ? { ...p, props: { ...p.props, data } } : p)),
  });
}

/** Count actual placed instances, including repeated uses of a shared definition. */
export function instances(project: Project, id: Stage) {
  let count = 0;
  function visit(key: string, depth: number) {
    if (depth > stages.length) return;
    for (const part of project.circuits[key]?.parts ?? []) {
      if (part.kind !== "chip") continue;
      if (part.props.circuit === id) count++;
      else visit(String(part.props.circuit), depth + 1);
    }
  }
  visit(project.main, 0);
  return count;
}
