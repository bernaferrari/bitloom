import type { Circuit } from "../model/types";
import type { Engine } from "../sim/engine";
import type { SignalPath } from "./mipsPaths";
import { instruction, mipsDetails, registerName, type sampleMips } from "./mips";

type Frame = ReturnType<typeof sampleMips>;

// Follow the data inputs used by this instruction. Always use actual wires, so
// a missing or replaced connection isn't papered over by a stock drawing.
export function instructionPath(
  circuit: Circuit,
  engine: Engine,
  frame: Frame,
  {
    pcPin,
    wdPin,
    next,
  }: { pcPin: string | undefined; wdPin: string | undefined; next: number | null },
): SignalPath {
  const { explain, dest } = mipsDetails(frame);
  const ins = frame.ir === null ? null : instruction(frame.ir);
  const identity = { id: "instruction", title: "This instruction" };
  function problem(description: string): SignalPath {
    // Leave open pins and unrelated signals visible when troubleshooting.
    return {
      ...identity,
      caption: "Check this instruction",
      description,
      parts: new Set(circuit.parts.map((p) => p.id)),
      wires: new Set(circuit.wires.map((w) => w.id)),
    };
  }
  if (explain.error || !ins) return problem(explain.text);
  const readings = new Map<string, string>();
  const parts = new Set<string>(),
    wires = new Set<string>();
  const input = (part: string, ...pins: string[]) => {
    parts.add(part);
    for (const wire of circuit.wires) {
      if (wire.to.part !== part || !pins.includes(wire.to.pin)) continue;
      parts.add(wire.from.part);
      wires.add(wire.id);
      const { part: driver, pin } = wire.from;
      const value = engine.value(engine.netAt(driver, pin, "out"), 32);
      const number = value.u ? "X" : String(value.v >>> 0);
      if (driver === "program") readings.set(wire.id, "");
      if (driver === "fields" && pin === "IMM")
        readings.set(wire.id, value.u ? "X" : String(value.v | 0));
      if (driver === "bank") readings.set(wire.id, number);
      if (driver === "ram" || driver === "arithmetic") readings.set(wire.id, number);
      if (driver === "writeback" && dest)
        readings.set(wire.id, registerName(dest) + " ← " + number);
      if (driver === "branch") readings.set(wire.id, value.u ? "X" : value.v ? "Jump" : "Next");
      if (driver === "k3") readings.set(wire.id, value.u ? "X" : "PC " + value.v * 4);
    }
  };
  const { a, b, pc, wd, result } = frame;
  let caption: string;
  let description = explain.text;
  const branch = ins.op === 4 || ins.op === 5;
  const memory = ins.op === 35 || ins.op === 43;
  if (branch) {
    input("program", "a");
    input("bank", "IR");
    input("branch", "A", "B");
    if (
      !pcPin ||
      next === null ||
      pc === null ||
      next !== ((pc + 4 + (frame.take ? ins.imm * 4 : 0)) & 1023)
    )
      return problem("Check the next address going into the program counter.");
    input("k3", "s", pcPin);
    input("pc", "d");
    if (parts.has("k2")) {
      input("k2", "a", "b");
      input("offset", "WORD");
    }
    input("k1", "a", "b");
    caption =
      next === pc
        ? "The program stays here"
        : frame.take
          ? "Jump to address " + next
          : "Continue to address " + next;
    description =
      next === pc
        ? "This branch jumps back to itself. The registers and memory keep their values."
        : registerName(ins.rs) +
          " and " +
          registerName(ins.rt) +
          (a === b ? " are equal" : " differ") +
          " (" +
          a +
          (a === b ? " = " : " ≠ ") +
          b +
          "). " +
          (frame.take ? "The branch condition is true." : "Run the next instruction.");
  } else {
    input("arithmetic", "A", ins.op === 0 ? "B" : "IMM");
    input(ins.op === 0 ? "bank" : "fields", ins.op === 0 ? "IR" : "WORD");
    if (memory) {
      input("index", "WORD");
      input("ram", "a");
      if (ins.op === 43) input("ram", "d");
    }
    if (ins.op !== 43) {
      if (!wdPin || wd === null) return problem("Check the value going back to the registers.");
      input("writeback", wdPin);
      input("bank", "WD");
    }

    const target = registerName(dest);
    if (ins.op !== 43 && !dest) {
      caption = "The zero register stays at 0";
      description = "The CPU ignores writes to $0.";
    } else if (ins.op === 43) {
      caption = "Store " + b + " in memory";
      description = "Copy " + registerName(ins.rt) + " to RAM at byte address " + result + ".";
    } else if (ins.op === 35) {
      caption = "Load " + wd + " into " + target;
      description =
        "Read RAM at byte address " + result + ". The result goes back to the registers.";
    } else if (ins.op === 9 && !ins.rs) {
      caption = "Set " + target + " to " + wd;
      description =
        "The ALU adds " + ins.imm + " to zero. Register " + target + " keeps the result for later.";
    } else {
      const rhs = ins.op === 9 ? ins.imm : b;
      const symbol = ins.op === 9 ? "+" : operationSymbol(ins.fn);
      caption =
        ins.op === 9 && ins.imm < 0
          ? a + " − " + Math.abs(ins.imm) + " = " + wd
          : a + " " + symbol + " " + rhs + " = " + wd;
      description =
        "The ALU combines " +
        registerName(ins.rs) +
        " and " +
        (ins.op === 0 ? registerName(ins.rt) : "the instruction value") +
        ", then writes the result to " +
        target +
        ".";
    }
  }
  return { ...identity, caption, description, parts, wires, readings };
}

const operationSymbol = (fn: number) =>
  (({ 33: "+", 35: "−", 36: "AND", 37: "OR", 38: "XOR" }) as Record<number, string>)[fn];

// A compact reading of the actual ROM, also for programs edited in place.
export function instructionSummary(word: number, pc: number) {
  const { op, rs, rt, rd, imm, fn, mnemonic } = instruction(word);
  const a = registerName(rs),
    b = registerName(rt);
  const address = rs ? a + (imm ? (imm < 0 ? " − " : " + ") + Math.abs(imm) : "") : String(imm);
  if (mnemonic === ".word") return "Unknown instruction";
  if (op === 4 || op === 5) {
    const target = (pc + 4 + imm * 4) & 1023;
    if (op === 4 && rs === rt) return target === pc ? "Stay here" : "Jump to " + target;
    return "If " + a + (op === 4 ? " = " : " ≠ ") + (rt ? b : "0") + " jump to " + target;
  }
  if (op === 35) return "Read memory[" + address + "] into " + b;
  if (op === 43) return "Save " + b + " in memory[" + address + "]";
  if (op === 9 && rs === rt && rs && imm)
    return (imm < 0 ? "Subtract " + Math.abs(imm) + " from " : "Add " + imm + " to ") + b;
  if (op === 9) return "Set " + b + " to " + address;
  if (fn === 33 && rd === rs) return "Add " + b + " to " + a;
  return registerName(rd) + " ← " + a + " " + operationSymbol(fn) + " " + b;
}
