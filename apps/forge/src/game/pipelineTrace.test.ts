import { expect, it, vi } from "vitest";
import type { Project } from "../model/types";
import { Engine } from "../sim/engine";
import { measurePipeline } from "./architecture";
import { changeDepth } from "./depth";
import { buildPipelineCpu } from "./pipelineCpu";
import { hardwareTrace } from "./pipelineSignals";
import { rvExperiment } from "./rvExperiment";
import { buildRV, configureRV } from "./rvHardware";
import { timings } from "./rvMemory";
import { programRV } from "./rvProgram";

function moveStage(project: Project, dx: number) {
  const main = project.circuits[project.main]!;
  const parts = main.parts.map((part) =>
    part.id === "alu" ? { ...part, x: part.x + dx } : part,
  );
  return { ...project, circuits: { ...project.circuits, [project.main]: { ...main, parts } } };
}

it("simulates only the requested cache configurations and none during a drag", () => {
  const p = buildRV(undefined, 4);
  const compile = vi.spyOn(Engine.prototype, "compile");
  try {
    const run = rvExperiment(p);
    expect(compile).toHaveBeenCalledTimes(1);
    const rows = run.rows;
    expect(rows).toHaveLength(3);
    expect(compile).toHaveBeenCalledTimes(3);
    for (let i = 1; i <= 10; i++) {
      const moved = moveStage(p, i);
      expect(hardwareTrace(moved)).toBe(run.live.trace);
      expect(rvExperiment(moved).rows).toBe(rows);
    }
    expect(compile).toHaveBeenCalledTimes(3);
  } finally {
    compile.mockRestore();
  }
});

it("invalidates for memory latency, nested ROM edits, rewiring, and independent copies", () => {
  const p = buildRV(undefined, 4);
  const initial = rvExperiment(p).live;
  const slower = configureRV(p, { timing: timings[2]! });
  expect(rvExperiment(slower).live.cycles).toBeGreaterThan(initial.cycles);
  const halt = programRV(slower, "halt");
  const short = rvExperiment(halt).live;
  expect(short.cycles).toBeLessThan(initial.cycles);
  const main = halt.circuits[halt.main]!;
  const wires = main.wires.slice(1);
  const rewired = { ...halt, circuits: { ...halt.circuits, [halt.main]: { ...main, wires } } };
  const trace = hardwareTrace(rewired);
  expect(trace).not.toBe(short.trace);
  expect(hardwareTrace({ ...rewired, id: "copy" })).not.toBe(trace);
  expect(hardwareTrace(p)).toBe(initial.trace);
});

it("reuses the MIPS design report until pipeline depth changes", () => {
  const p = buildPipelineCpu();
  const initial = measurePipeline(p);
  const moved = moveStage(p, 3);
  expect(measurePipeline(moved)).toBe(initial);
  const deeper = measurePipeline(changeDepth(moved, 7));
  expect(deeper.actual.cycles).toBeGreaterThan(initial.actual.cycles);
});

it("keeps layout-only traces across board switches and history navigation", () => {
  const first = buildPipelineCpu();
  const second = { ...buildPipelineCpu(), id: "other" };
  const firstTrace = hardwareTrace(first);
  const secondTrace = hardwareTrace(second);
  expect(secondTrace).not.toBe(firstTrace);
  expect(hardwareTrace(moveStage(first, 2))).toBe(firstTrace);
  expect(hardwareTrace(moveStage(second, 3))).toBe(secondTrace);
  expect(hardwareTrace(first)).toBe(firstTrace);
});
