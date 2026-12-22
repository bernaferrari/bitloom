import { describe, expect, it } from "vitest";
import { findChips } from "../model/findChips";
import { Engine } from "../sim/engine";
import { Timeline } from "../sim/timeline";
import { buildCoreArray, coreCounts, runCoreExperiment, taps } from "./coreArray";

describe("independent MIPS instances", () => {
  it.each(coreCounts)("locates and repairs one bad read across %i cores", (count) => {
    const project = buildCoreArray(count);
    const timeline = new Timeline();
    const sim = new Engine(timeline);
    sim.compile(project, project.main);
    expect(runCoreExperiment(sim, count)).toBe(true);
    expect(timeline.length).toBe(109);
    const last = "cpu" + count;
    const groups = taps.map((t) =>
      project.circuits[project.main]!.parts.map((core) => sim.netAt(core.id, t.id, "out")),
    );
    const data = () => groups.map((group) => [sim.v[group[0]!], sim.v[group.at(-1)!]]);
    expect(data()).toEqual([
      [8, 9],
      [0, 0],
      [8, 9],
    ]);
    const hit = timeline.firstDifference(groups, sim.v.length)!;
    expect(hit.group).toBe(1);
    expect(sim.ticks).toBe(107);
    timeline.seek(sim, hit.index);
    expect(sim.ticks).toBe(105);
    expect(data()).toEqual([
      [0, 0],
      [8, 9],
      [32, 32],
    ]);
    // Rewind across the live edit, then branch from the bad load.
    const key = last + "/memory/mem/ram";
    timeline.seek(sim, 0);
    expect(sim.ticks).toBe(0);
    expect(sim.nodeByKey.get(key)?.state.mem?.[0]).toBe(0);
    timeline.seek(sim, hit.index);
    expect(sim.nodeByKey.get(key)?.state.mem?.[0]).toBe(9);
    expect(sim.pokeMemory(key, 0, 8)).toBe(true);
    sim.tick();
    sim.tick();
    expect(data()).toEqual([
      [8, 8],
      [0, 0],
      [8, 8],
    ]);
    expect(sim.nodeByKey.get("cpu1/memory/mem/ram")?.state.mem?.[0]).toBe(8);
  });

  it("searches beyond the first 500 instances and targets the correct reused chip", () => {
    const project = buildCoreArray(32);
    expect(findChips(project, "fetch")).toHaveLength(32);
    expect(findChips(project, "fetch", 5)).toHaveLength(5);
    for (const query of ["Core 32 / Execute / Forward B", "core 32 execute forward b"]) {
      expect(findChips(project, query).map((m) => m.path.map((p) => p.id))).toEqual([
        ["cpu32", "alu", "forwardB"],
      ]);
    }
    expect(findChips(project, "core 16").map((m) => m.name)).toEqual(["Core 16"]);
    expect(findChips(project, "core 32 / missing")).toEqual([]);
  });
});
