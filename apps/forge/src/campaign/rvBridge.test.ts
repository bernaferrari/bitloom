import { describe, expect, it } from "vitest";
import { boxesOverlap } from "../canvas/freeSpot";
import { rvExperiment } from "../game/rvExperiment";
import { settings } from "../game/rvHardware";
import { rvSource } from "../game/rvProgram";
import { partBounds } from "../model/geometry";
import { readProject } from "../state/share";
import { completedPath } from "./exampleComputer";
import { kits } from "./hardware";
import { buildStudentRV, runStudentRV, studentRVSource } from "./rvBridge";
import { buildWide, correctChain } from "./wide";

describe("student arithmetic in the RV32I pipeline", () => {
  it("runs the same loop at both cache sizes and accounts for the actual data requests", () => {
    const wide = buildWide(completedPath(), correctChain);
    const small = runStudentRV(wide, studentRVSource);
    const large = runStudentRV(wide, studentRVSource, 16);
    expect(small).toMatchObject({
      passed: true,
      lines: 4,
      dataHits: 0,
      dataMisses: 8,
      waitCycles: 54,
    });
    expect(large).toMatchObject({
      passed: true,
      lines: 16,
      dataHits: 8,
      dataMisses: 0,
      waitCycles: 6,
    });
    expect(small.cycles).toBeGreaterThan(large.cycles);
    expect(small.fetchMisses).toBeGreaterThan(large.fetchMisses);
    for (const run of [small, large]) {
      expect(run.trace).toHaveLength(run.cycles + 1);
      expect(run.stores.map(({ address, value }) => [address, value])).toEqual([
        [0, 7],
        [16, 3],
        [32, 40],
      ]);
      expect(run.trace[run.stores.at(-1)!.cycle]?.effect).toContain("RAM[32] ← 40");
      expect(run.trace.find((t) => t.pc === 0)?.instruction).toBe("addi x1, x0, 7");
      expect(run.trace.filter((t) => t.data && !t.data.store)).toHaveLength(8);
      expect(structuredClone(run)).toEqual(run);
    }
    expect(small.trace.find((t) => t.data && !t.data.store)?.data).toMatchObject({
      line: 0,
      address: 0,
      resident: 16,
      hit: false,
    });
    expect(large.trace.find((t) => t.data && !t.data.store)?.data).toMatchObject({
      line: 0,
      address: 0,
      resident: 0,
      hit: true,
    });
  });

  it("keeps the student's hierarchy in an editable copy and replays SUB after a file round trip", () => {
    const wide = buildWide(completedPath(), correctChain);
    const source = "addi x1, x0, 1\nsub x2, x0, x1\nsw x2, 0(x0)\nhalt";
    const processor = buildStudentRV(wide, source, 16);
    const alu = processor.circuits.rvInteger!;
    const placement = alu.parts.find((part) => part.props.circuit === "student_wide")!;
    expect(placement.kind).toBe("chip");
    expect(alu.parts.some((part) => part.kind === "add")).toBe(false);
    for (const part of alu.parts) {
      if (part === placement) continue;
      expect(
        boxesOverlap(partBounds(part, processor), partBounds(placement, processor)),
        part.id,
      ).toBe(false);
    }
    expect(processor.circuits.student_not!.wires).toEqual(wide.circuits.not!.wires);
    expect(processor.circuits.student_not!.wires).not.toBe(wide.circuits.not!.wires);
    const imported = readProject(JSON.parse(JSON.stringify(processor)));
    if (!imported.ok) throw Error(imported.reason);
    expect(rvSource(imported.project)).toBe(source);
    expect(settings(imported.project).lines).toBe(16);
    const replay = rvExperiment(imported.project).live;
    expect(replay.complete).toBe(true);
    expect(replay.error).toBeUndefined();
    expect(replay.actual.stores.at(-1)?.value).toBe("RAM[0] ← 4294967295");
  });

  it("reports a changed carry at the first wrong register write, then stores the actual result", () => {
    const chain = [...correctChain];
    chain[1] = "cin";
    const broken = buildWide(completedPath(), chain);
    const run = runStudentRV(broken, "addi x1, x0, 15\naddi x1, x1, 1\nsw x1, 0(x0)\nhalt");
    expect(run.passed).toBe(false);
    expect(run.mismatch).toMatchObject({ expected: "x1 ← 16", observed: "x1 ← 0" });
    expect(run.trace[run.mismatch!.cycle]?.effect).toContain("x1 ← 0");
    expect(run.stores.at(-1)).toMatchObject({ address: 0, value: 0 });
  });

  it("uses the original NAND in the datapath and never substitutes a built-in adder", () => {
    const path = completedPath();
    path.circuits.not = kits.not.circuit;
    const broken = buildWide(path, correctChain);
    const run = runStudentRV(broken, studentRVSource);
    expect(run.passed).toBe(false);
    expect(run.mismatch).toMatchObject({ expected: "x1 ← 7", observed: "x1 ← X" });
    delete broken.circuits.not;
    expect(runStudentRV(broken, studentRVSource)).toMatchObject({
      passed: false,
      cycles: 0,
      issue: expect.stringMatching(/missing/),
    });
  });

  it("bounds a nonterminating ROM and separates assembly errors from hardware traps", () => {
    const wide = buildWide(completedPath(), correctChain);
    expect(runStudentRV(wide, "addi x1, x0, 8000")).toMatchObject({
      passed: false,
      cycles: 0,
      issue: expect.stringContaining("Line 1"),
      trace: [],
    });
    expect(runStudentRV(wide, "lw x1, 3(x0)\nhalt")).toMatchObject({
      passed: false,
      issue: "Invalid data address",
    });
    expect(runStudentRV(wide, "addi x1, x0, 1")).toMatchObject({
      passed: false,
      issue: expect.stringMatching(/add halt/),
    });
    expect(runStudentRV(wide, "nop\n".repeat(257))).toMatchObject({
      passed: false,
      cycles: 0,
      issue: expect.stringContaining("256 instructions"),
    });
    const loop = runStudentRV(wide, "again: j again");
    expect(loop).toMatchObject({
      passed: false,
      cycles: 2048,
      issue: expect.stringMatching(/2048 cycles/),
    });
    expect(loop.trace).toHaveLength(2049);
  });
});
