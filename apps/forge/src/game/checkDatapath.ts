import type { Project } from "../model/types";
import { Engine } from "../sim/engine";
import { buildMips, instruction, registerName, sampleMips, explainMips } from "./mips";

// The two engines start cold. Neither compiling nor stepping here changes the user's replay position.
export function checkDatapath(project: Project) {
  const source = project.circuits[project.main]!.parts.find((p) => p.id === "program")!;
  const reference = buildMips();
  reference.circuits.fetch!.parts.find((p) => p.id === "program")!.props = { ...source.props };
  const actual = new Engine(),
    expected = new Engine();
  actual.compile(project, project.main);
  expected.compile(reference, reference.main);
  const limit = 128;
  for (let cycle = 0; cycle < limit; cycle++) {
    const a = sampleMips(actual),
      b = sampleMips(expected);
    const fail = (name: string, got: number | null, want: number | null) => ({
      cycle,
      error: name + " is " + (got ?? "X") + ", expected " + (want ?? "X"),
    });
    if (a.pc !== b.pc) return fail("PC", a.pc, b.pc);
    if (a.ir !== b.ir) return fail("Instruction", a.ir, b.ir);
    for (let i = 1; i < 32; i++) {
      if (a.registers[i] !== b.registers[i])
        return fail(registerName(i), a.registers[i]!, b.registers[i]!);
    }
    const ram = actual.nodeByKey.get("ram")?.state;
    const ref = expected.nodeByKey.get("data/ram")!.state;
    if (ram?.mem?.length !== ref.mem!.length)
      return { cycle, error: "Check data RAM size and connections" };
    for (let i = 0; i < ram.mem.length; i++) {
      const got = ram.memu?.[i] ? null : ram.mem[i]!;
      const want = ref.memu?.[i] ? null : ref.mem![i]!;
      if (got !== want) return fail("RAM[" + i * 4 + "]", got, want);
    }
    if (b.ir === null || b.pc === null) return { cycle, error: "Unknown instruction or address" };
    const expectedEffect = explainMips(b);
    if (expectedEffect.error) return { cycle, error: expectedEffect.text };
    const { op, imm } = instruction(b.ir);
    if ((op === 4 || op === 5) && imm === -1 && b.take && a.take) return { cycle, error: null };
    if (cycle) {
      actual.tick();
      expected.tick();
    }
    actual.tick();
    expected.tick();
  }
  return { cycle: limit - 1, error: null };
}

export function explainMismatch(error: string) {
  return error.replace(" is X, expected ", " is unknown. Expected ");
}
