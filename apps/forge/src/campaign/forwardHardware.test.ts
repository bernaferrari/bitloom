import { describe, expect, it } from "vitest";
import { diagnosticBody } from "../../scripts/forwardExample";
import { boxesOverlap } from "../canvas/freeSpot";
import { rvExperiment } from "../game/rvExperiment";
import { configureRV, settings } from "../game/rvHardware";
import { sampleOutput } from "../grading/signals";
import { partBounds } from "../model/geometry";
import { Engine } from "../sim/engine";
import { readProject } from "../state/share";
import { completedPath } from "./exampleComputer";
import { buildForwardRV, runForwardRV } from "./forwardHardware";
import { forwardIndex, wrapForwardProgram, type ForwardChoice } from "./forwarding";
import { buildWide, correctChain } from "./wide";

const correct = ["raw", "wb", "mem", "mem", "raw", "raw", "raw", "raw"] as const;
const source = wrapForwardProgram(diagnosticBody);
const change = (index: number, value: ForwardChoice) =>
  correct.map((choice, i) => (i === index ? value : choice));
const wide = buildWide(completedPath(), correctChain);

describe("student forwarding hardware", () => {
  it("drives the physical mux for every row, including raw x0 equality and both matches", () => {
    const sample = { raw: 0x80000001, mem: 0xffffffff, wb: 0x76543210 };
    const project = buildForwardRV(wide, correct, source);
    const sim = new Engine();
    sim.compile(project, "bypass");
    for (let index = 0; index < 8; index++) {
      const src = index & 4 ? 0 : 31;
      const md = index & 2 ? src : 12;
      const wd = index & 1 ? src : 13;
      sim.driveInputs(
        new Map(
          Object.entries({
            SRC: src,
            MD: md,
            WD: wd,
            RAW: sample.raw,
            MV: sample.mem,
            WV: sample.wb,
          }),
        ),
      );
      expect(sim.value(sim.netAt("row", "o", "out"), 3)).toMatchObject({ v: index, u: 0 });
      expect(sampleOutput(sim, "VALUE", 32)).toMatchObject({ v: sample[correct[index]!], u: 0 });
    }
  });

  it("observes actual address, selectors and data, even when raw and MEM happen to agree", () => {
    const run = runForwardRV(wide, correct, source);
    expect(run).toMatchObject({ passed: true, stores: [{ address: 64, value: 14 }] });
    const priority = run.trace.find((frame) => frame.a.index === 3)!;
    expect(priority).toMatchObject({
      instruction: "add x7, x5, x0",
      md: 5,
      wd: 5,
      a: { src: 5, chosen: "mem", raw: 9, mem: 9, wb: 3, value: 9 },
    });
    for (const { md, wd, a, b } of run.trace) {
      for (const lane of [a, b]) {
        expect(lane.index).toBe(forwardIndex(lane.src, md, wd));
        expect(lane.chosen).toBe(correct[lane.index]);
        expect(lane.value).toBe(lane[correct[lane.index]!]);
      }
    }
    expect(structuredClone(run)).toEqual(run);
  });

  it("protects x0 in both store operands and counts a held store only once", () => {
    const body = "addi x0, x31, 4\nsw x0, 12(x0)\naddi x10, x31, 3";
    const run = runForwardRV(wide, correct, wrapForwardProgram(body));
    expect(run.passed).toBe(true);
    expect(run.trace.some((frame) => frame.blocked)).toBe(true);
    expect(
      run.trace.find((frame) => frame.instruction.startsWith("sw ") && frame.a.mem === 6),
    ).toMatchObject({
      a: { src: 0, chosen: "raw", value: 0 },
      b: { src: 0, chosen: "raw", value: 0 },
    });
    expect(run.stores.map(({ address, value }) => [address, value])).toEqual([
      [12, 0],
      [12, 0],
      [12, 0],
      [64, 4],
    ]);
  });

  it("preserves wrong stores and the first bad write from the independent ISA check", () => {
    const stale = runForwardRV(wide, change(3, "wb"), source);
    const dropped = runForwardRV(wide, change(1, "raw"), source);
    expect(stale).toMatchObject({
      passed: false,
      issue: expect.stringContaining("x7 ← 3 instead of x7 ← 9"),
      stores: [{ address: 64, value: 8 }],
    });
    expect(dropped).toMatchObject({
      passed: false,
      issue: expect.stringContaining("x10 ← 16 instead of x10 ← 15"),
      stores: [{ address: 64, value: 15 }],
    });
    expect(stale.trace.find((frame) => frame.a.index === 3)?.a).toMatchObject({
      chosen: "wb",
      value: 3,
    });
    expect(dropped.trace.find((frame) => frame.a.index === 1)?.a).toMatchObject({
      chosen: "raw",
      value: 7,
    });
    // A matching final store alone cannot rescue an intervening incorrect write to x5.
    expect(runForwardRV(wide, change(7, "mem"), source)).toMatchObject({
      passed: false,
      issue: expect.stringContaining("x5"),
      stores: [{ value: 14 }],
    });
  });

  it("puts the same ROM on operand B and retains editable hardware across a project round trip", () => {
    const mirrored = wrapForwardProgram(
      diagnosticBody
        .replace("add x7, x5, x0", "add x7, x0, x5")
        .replace("add x10, x6, x7", "add x10, x7, x6"),
    );
    const run = runForwardRV(wide, correct, mirrored);
    expect(run.passed).toBe(true);
    expect(run.trace.find((frame) => frame.b.index === 3)?.b).toMatchObject({
      chosen: "mem",
      value: 9,
    });
    expect(run.trace.find((frame) => frame.b.index === 1)?.b).toMatchObject({
      chosen: "wb",
      value: 6,
    });
    const project = buildForwardRV(wide, correct, mirrored);
    const imported = readProject(JSON.parse(JSON.stringify(project)));
    if (!imported.ok) throw Error(imported.reason);
    const copy = imported.project;
    expect(copy.circuits.student_not!.wires).toEqual(wide.circuits.not!.wires);
    expect(settings(copy)).toMatchObject({ lines: 16, forward: true });
    expect(rvExperiment(copy).live.error).toBeUndefined();
    expect(rvExperiment(configureRV(copy, { forward: false })).live.error).toBeDefined();
    const parts = copy.circuits.bypass!.parts;
    for (const [index, part] of parts.entries()) {
      for (const other of parts.slice(index + 1)) {
        expect(
          boxesOverlap(partBounds(part, copy), partBounds(other, copy)),
          part.id + " " + other.id,
        ).toBe(false);
      }
    }
  });

  it("reports assembly errors, incomplete controls, and traps as failed attempts", () => {
    expect(runForwardRV(wide, correct, "oops")).toMatchObject({
      passed: false,
      cycles: 0,
      issue: expect.stringContaining("Line 1"),
    });
    expect(runForwardRV(wide, correct, "lw x1, 3(x0)\nhalt")).toMatchObject({
      passed: false,
      issue: "Invalid data address",
    });
    expect(runForwardRV(wide, change(1, ""), source)).toMatchObject({
      passed: false,
      cycles: 0,
      trace: [],
      stores: [],
    });
    expect(() => buildForwardRV(wide, correct.slice(1), source)).toThrow("eight rows");
  });
});
