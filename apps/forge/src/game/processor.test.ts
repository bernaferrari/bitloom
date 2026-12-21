import { expect, it } from "vitest";
import { runSpec, failureText } from "../cpu8/harness";
import { FINALE } from "./cpuLevels";
import { buildProcessor } from "./processor";

it("runs the entire Mini-Beta suite on the editable processor", () => {
  const runs = runSpec(buildProcessor(), { programs: FINALE });
  expect(runs.filter((r) => !r.pass).map(failureText)).toEqual([]);
});

import { debugCpu, programs, replayInstruction } from "../cpu8/debugger";
import { Engine } from "../sim/engine";
it("replays a branch, a load and a backwards step on the visible circuit", () => {
  const p = buildProcessor(),
    e = new Engine();
  e.compile(p, p.main);
  for (const [index] of programs.entries()) {
    const run = debugCpu(p, index);
    expect(run.pass, run.failure?.message).toBe(true);
    expect(run.cycles[0]!.registers).toEqual([0, 0, 0]);
    for (let i = run.cycles.length - 1; i >= 0; i--) {
      replayInstruction(e, p, run.cycles, i);
      const cycle = run.cycles[i]!;
      expect(e.value(e.netAt("PC", "i", "in"), 8)).toEqual({ v: cycle.pc, u: 0 });
      expect(e.getInput("INSTR")).toBe(cycle.word);
      if (cycle.outen) expect(e.value(e.netAt("OUT", "i", "in"), 8).v).toBe(cycle.want.out);
    }
  }
});
it("locates a bad write before it reaches the output", () => {
  const p = buildProcessor();
  const wd = p.circuits.main!.wires.find((w) => w.to.pin === "WD")!;
  wd.from = { part: "IN", pin: "o" };
  const run = debugCpu(p, 0);
  expect(run.failure?.at).toBe(0);
  expect(run.cycles[0]!.mismatch).toEqual({ reg: 0, expected: 7, actual: 0 });
});
