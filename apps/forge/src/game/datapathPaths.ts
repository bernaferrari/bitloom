import { pinKey, referenceWire, unitName, sumStart } from "./mipsWorkbench";
import { instructionPath } from "./mipsInstructionPath";
import type { Circuit } from "../model/types";
import type { Engine } from "../sim/engine";
import type { SignalPath } from "./mipsPaths";
import { instruction, mipsDetails, registerName, sampleMips } from "./mips";

// Follow the receiving pins of each task. A shared driver may also feed unrelated tasks.
// Use actual endpoints so a student's rewiring is visible in both views.
export function datapathPaths(circuit: Circuit, engine: Engine, focus?: string) {
  const f = sampleMips(engine);
  const op = f.ir === null ? null : instruction(f.ir);
  const next = engine.value(engine.netAt("pc", "d", "in"), 8);
  const source = (part: string, pin: string) =>
    circuit.wires.find((w) => w.to.part === part && w.to.pin === pin)?.from;
  // Follow the actual selector, including edits that swap either data input.
  function selectedPin(mux: string) {
    const select = engine.value(engine.netAt(mux, "s", "in"), 1);
    return select.u ? undefined : "d" + select.v;
  }
  const pcPin = selectedPin("k3");
  const wdPin = selectedPin("writeback");
  const pcSource = pcPin && source("k3", pcPin)?.part;
  const wdSource = wdPin && source("writeback", wdPin)?.part;
  const { dest, explain } = mipsDetails(f);
  const origin = wdSource === "ram" ? "RAM" : wdSource === "arithmetic" ? "ALU" : "Write input";
  const write = explain.error
    ? explain.text
    : dest
      ? origin + " → " + registerName(dest) + " · " + (f.wd ?? "X")
      : "No register write this cycle";
  const path = (id: string, title: string, caption: string, inputs: string[]): SignalPath => {
    const wires = new Set<string>(),
      parts = new Set<string>();
    for (const { id, from, to } of circuit.wires) {
      if (!inputs.includes(pinKey(to)) && !(inputs.includes("clock") && from.part === "clock"))
        continue;
      wires.add(id);
      parts.add(from.part);
      parts.add(to.part);
    }
    return { id, title, caption, wires, parts };
  };
  const meanings: Record<string, string> = {
    fetch: "The program counter (PC) points to the instruction to read from program memory.",
    branch: "The branch compares two registers and chooses the next instruction address.",
    alu: "The arithmetic logic unit (ALU) calculates a result or a memory address.",
    memory:
      "An address picks a location in memory. A store writes a value there and a load reads it.",
    write:
      "Write back sends the selected result to a register, a small storage location inside the CPU.",
    clock: "Each rising edge saves the new values and moves the CPU to its next instruction.",
  };
  const live = instructionPath(circuit, engine, f, {
    pcPin,
    wdPin,
    next: next.u ? null : next.v * 4,
  });
  if (live.readings && f.pc === 28 && op?.op === 4 && op.imm === -1 && f.take) {
    const rom = circuit.parts.find((p) => p.id === "program");
    const start = sumStart(
      String(rom?.props.data ?? "")
        .trim()
        .split(/[\s,]+/)
        .map((s) => parseInt(s, 16) >>> 0),
    );
    const ram = engine.nodeByKey.get("ram")?.state;
    if (start && ram?.mem && !ram.memu?.[0]) {
      live.caption = "Total in memory · " + ram.mem[0];
      live.description = "The last instruction repeats. The total stays in memory.";
    }
  }
  const immediate = op?.op === 9 || op?.op === 35 || op?.op === 43;
  const branch = op?.op === 4 || op?.op === 5;
  const paths = [
    live,
    path(
      "fetch",
      "Fetch",
      "PC " + (f.pc ?? "X") + "  →  " + (op?.mnemonic ?? "Unknown instruction"),
      ["program.a", "bank.IR", "fields.WORD", "address.INDEX", "PC.i"],
    ),
    path(
      "branch",
      "Next PC",
      (pcSource === "k2" ? "Branch taken" : pcSource === "k1" ? "Sequential" : "Next address") +
        "  →  PC " +
        (next.u ? "X" : next.v * 4),
      [
        "pc.d",
        "k1.a",
        "k1.b",
        "k3.s",
        "k3." + pcPin,
        "branch.A",
        "branch.B",
        ...(pcSource === "k1" ? [] : ["offset.WORD", "k2.a", "k2.b"]),
      ],
    ),
    path(
      "alu",
      "ALU",
      branch
        ? "The branch uses a separate comparison"
        : "Inputs " +
            (f.a ?? "X") +
            " and " +
            (immediate ? op.imm : (f.b ?? "X")) +
            "  →  " +
            (f.result ?? "X"),
      [
        "arithmetic.A",
        immediate ? "arithmetic.IMM" : "arithmetic.B",
        op?.op === 35 || op?.op === 43 ? "index.WORD" : "writeback.d0",
      ],
    ),
    path(
      "memory",
      "Memory",
      op?.op === 35
        ? "Load from byte " + (f.result ?? "X")
        : op?.op === 43
          ? "Store at byte " + (f.result ?? "X")
          : "No load or store this cycle",
      ["index.WORD", "ram.a", "ram.we", ...(op?.op === 35 ? ["writeback.d1"] : ["ram.d"])],
    ),
    path("write", "Write back", write, [
      "writeback.s",
      "bank.WD",
      ...(wdPin ? ["writeback." + wdPin] : ["writeback.d0", "writeback.d1"]),
    ]),
    path("clock", "Clock", "The rising edge updates the PC, registers and data memory.", ["clock"]),
  ];
  // Trace only the selected group. Read from the actual drivers so that
  // rewiring, including an unknown value, is visible in either renderer.
  if (focus?.startsWith("input/")) {
    const key = focus.slice(6);
    const expected = referenceWire(key);
    if (expected) {
      const current = circuit.wires.find((w) => pinKey(w.to) === key);
      const source = current?.from ?? expected.from;
      const data = current && engine.value(engine.netAt(source.part, source.pin, "out"), 32);
      const value = !data || data.u ? "X" : String(data.v >>> 0);
      paths.push({
        id: focus,
        title: "Connection",
        caption: current
          ? unitName(source.part) + " → " + unitName(expected.to.part)
          : "Missing wire to " + unitName(expected.to.part),
        description: current
          ? "The wire carries " + value + " into " + unitName(expected.to.part) + "."
          : "The dashed line shows the original connection from " + unitName(source.part) + ".",
        parts: new Set([source.part, expected.to.part]),
        wires: new Set(current ? [current.id] : []),
        readings: new Map(current ? [[current.id, value]] : []),
      });
    }
  }
  const traced = paths.find((p) => p.id === focus);
  if (traced && meanings[traced.id]) {
    traced.description = meanings[traced.id];
    traced.readings = new Map();
    for (const wire of circuit.wires) {
      if (!traced.wires.has(wire.id)) continue;
      const from = wire.from;
      const v = engine.value(engine.netAt(from.part, from.pin, "out"), 32);
      traced.readings.set(
        wire.id,
        v.u
          ? "X"
          : from.part === "program"
            ? (op?.mnemonic ?? "?")
            : from.pin === "IMM"
              ? String(v.v | 0)
              : String(v.v >>> 0),
      );
    }
  }
  return {
    paths: paths.filter((p) => p.id === "instruction" || p.id.startsWith("input/") || p.wires.size),
    preferred: "instruction",
  };
}
