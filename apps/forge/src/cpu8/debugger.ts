import type { Project } from "../model/types";
import type { Engine } from "../sim/engine";
import { LIBRARY } from "../model/library";
import { NOP, runCpu, type CpuCycle, words } from "./harness";

export const programs = [
  { name: "Addition", source: "LDI(7, R0)\nLDI(5, R1)\nADD(R0, R1, R2)\nOUT(R2)\nHALT()" },
  {
    name: "Countdown",
    source: "LDI(5, R0)\nloop: OUT(R0)\nADDC(R0, -1, R0)\nBNE(R0, loop)\nHALT()",
  },
  { name: "Memory", source: "LDI(42, R0)\nST(R0, 8, R3)\nLD(R3, 8, R1)\nOUT(R1)\nHALT()" },
];

export function cpuPins(project: Project) {
  const main = project.circuits[project.main]!;
  const pin = (label: string, dir: "input" | "output") =>
    main.parts.find((p) => p.label === label && LIBRARY[p.kind]?.boundary === dir)?.id;
  const ir = pin("INSTR", "input"),
    clock = pin("CLK", "input");
  if (!ir || !clock || !["PC", "OUT", "OUTEN"].every((k) => pin(k, "output"))) return null;
  return { ir, clock, reset: pin("RST", "input"), input: pin("IN", "input") };
}

export function debugCpu(project: Project, program: number) {
  const spec = programs[program]!;
  const bank = project.circuits[project.main]!.parts.find(
    (p) => p.kind === "chip" && p.id === "regs",
  );
  const regs =
    bank && project.circuits[String(bank.props.circuit)]?.parts.filter((p) => p.kind === "reg");
  const registers = regs && [0, 1, 2].map((i) => regs.find((p) => p.label === "R" + i)?.id);
  return runCpu(project, words(spec.source), [], spec.name, {
    maxCycles: 64,
    registers: registers?.every(Boolean) ? registers.map((id) => "regs/" + id) : undefined,
  });
}

// Recreate the selected cycle just before its rising edge. The panel and
// canvas then agree, including inside a particular placed instance.
export function replayInstruction(
  sim: Engine,
  project: Project,
  cycles: CpuCycle[],
  index: number,
) {
  const pins = cpuPins(project);
  if (!pins || !cycles[index]) return;
  sim.reset();
  const set = (id: string | undefined, v: number) => {
    if (id) sim.setNodeInput(id, v);
  };
  const pulse = () => {
    set(pins.clock, 1);
    set(pins.clock, 0);
  };
  set(pins.clock, 0);
  set(pins.input, 0);
  set(pins.ir, NOP);
  set(pins.reset, 1);
  pulse();
  set(pins.reset, 0);
  for (const cycle of cycles.slice(0, index + 1)) {
    set(pins.ir, cycle.word);
    set(pins.input, cycle.input ?? 0);
    if (cycle.n <= index) pulse();
  }
}
