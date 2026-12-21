import { it, expect } from "vitest";
import { buildPipelineCpu, prefixProgram, isPipelineCpu } from "./pipelineCpu";
import { hardwareTrace, samplePipeline } from "./pipelineSignals";
import { Engine } from "../sim/engine";
import { readProject } from "../state/share";
import { buildMips, sumProgram } from "./mips";
import { pipelineTrace, schedulePipeline } from "./mipsPipeline";
import { partBounds } from "../model/geometry";
import { boxesOverlap } from "../canvas/freeSpot";
import { outputGuide, signalCone } from "./outputPaths";

it("runs a program through real pipeline registers after a file round trip", () => {
  const result = readProject(JSON.parse(JSON.stringify(buildPipelineCpu())));
  if (!result.ok) throw Error(result.reason);
  expect(isPipelineCpu(result.project)).toBe(true);
  const sim = new Engine();
  sim.compile(result.project, result.project.main);
  const frames = hardwareTrace(result.project);
  expect(frames).toHaveLength(117);
  expect(frames.filter((f) => f.hold)).toHaveLength(8);
  expect(frames.filter((f) => f.events.includes("redirect"))).toHaveLength(14);
  expect(frames.filter((f) => f.store)).toHaveLength(16);
  expect(frames[52]).toMatchObject({ hold: 1, load: 10, executing: 8 });
  expect(frames[53]!.words.slice(0, 3)).toEqual([...frames[52]!.words.slice(0, 2), 0]);
  expect(frames[54]!.executing).toBe(9);
  expect(frames[54]!.detail[2]).toBe("= 8");
  for (let i = 0; i < frames.length; i++) {
    expect(samplePipeline(sim)).toEqual(frames[i]);
    sim.tick();
    sim.tick();
  }
  const ram = sim.nodeByKey.get("memory/mem/ram")?.state.mem;
  expect(Array.from(ram!.slice(0, 8))).toEqual([8, 15, 21, 26, 30, 33, 35, 36]);
});

for (const [name, program] of [
  ["sum", sumProgram],
  ["prefix sums", prefixProgram],
  ["back-to-back writers", [0x24080005, 0x25080001, 0x25080001, 0x01084821, 0x1000ffff]],
  ["load destinations", [0x8c080000, 0x8c080004, 0x24080003, 0x1000ffff]],
  ["flushed writes", [0x24080005, 0x11080002, 0xac080000, 0x24090001, 0x1000ffff]],
] as const) {
  it("matches the single-cycle reference at every write-back for " + name, () => {
    const history = hardwareTrace(buildPipelineCpu([...program]));
    const trace = pipelineTrace(buildMips([...program]));
    expect(trace.error).toBe("");
    const model = schedulePipeline(trace.operations, true);
    expect(history).toHaveLength(model.cycles);
    expect(history.filter((f) => f.hold)).toHaveLength(model.stalls);
    expect(history.filter((f) => f.reg)).toHaveLength(model.rows.filter((row) => row.dest).length);
    expect(history.filter((f) => f.store)).toHaveLength(
      model.rows.filter((row) => row.mnemonic === "sw").length,
    );
    for (const row of model.rows) {
      expect(history[row.execute - 1]!.executing).toBe(row.pc >>> 2);
      const retire = history[row.write - 1]!;
      expect(retire.words[4]).toBe(program[row.pc >>> 2]);
      expect(retire.reg).toBe(row.dest);
      if (row.dest) expect(row.data.endsWith("← " + retire.write)).toBe(true);
    }
  });
}

it("keeps every part separate", () => {
  const p = buildPipelineCpu();
  const overlaps = [];
  for (const c of Object.values(p.circuits))
    for (const [i, a] of c.parts.entries())
      for (const b of c.parts.slice(i + 1))
        if (boxesOverlap(partBounds(a, p), partBounds(b, p)))
          overlaps.push(c.id + " " + a.id + " " + b.id);
  expect(overlaps).toEqual([]);
});
it("traces a selected output back to register boundaries and changes paths with the mux", () => {
  const p = buildPipelineCpu();
  const sim = new Engine();
  const c = p.circuits.bypass!;
  sim.compile(p, c.id);
  sim.setInput("SRC", 8);
  sim.setInput("WD", 8);
  expect(outputGuide(c, sim, "pin/VALUE")?.paths[0]?.parts.has("WV")).toBe(true);
  sim.setInput("MD", 8);
  const parts = signalCone(c, sim, ["VALUE"]).parts;
  expect(parts.has("MV")).toBe(true);
  expect(parts.has("WV")).toBe(false);
  sim.compile(p, "decode");
  const path = signalCone(p.circuits.decode!, sim, ["STALL"]);
  expect(path.parts.has("IFID")).toBe(true);
  expect(path.parts.has("INST")).toBe(false);
});
