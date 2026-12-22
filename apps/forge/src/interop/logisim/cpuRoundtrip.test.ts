import { it, expect } from "vitest";
import { buildMips } from "../../game/mips";
import { buildPipelineCpu } from "../../game/pipelineCpu";
import { instructionPaths } from "../../game/instructionPath";
import { hardwareTrace } from "../../game/pipelineSignals";
import { Engine } from "../../sim/engine";
import { exportCirc } from "./export";
import { importCirc } from "./import";

for (const cpu of [buildMips, buildPipelineCpu])
  it("preserves register and RAM behavior through .circ for " + cpu.name, () => {
    const original = cpu();
    const { xml, report } = exportCirc(original);
    expect(report.errors).toEqual([]);
    expect(xml).not.toMatch(/loc="\(\d+,-/);
    const restored = importCirc(xml);
    expect(restored.report.errors).toEqual([]);
    const sims = [original, restored.project].map((p) => {
      const sim = new Engine();
      sim.compile(p, p.main);
      return sim;
    });
    function state(sim: Engine) {
      return sim.nodes
        .filter((n) => ["reg", "ram"].includes(n.part.kind))
        .map((n) => (n.state.mem ? [n.state.mem, n.state.memu] : sim.value(n.outs[0]!, 32)));
    }
    expect(state(sims[0]!).length).toBeGreaterThan(32);
    for (let i = 0; i < 117; i++) {
      expect(state(sims[1]!), "cycle " + i).toEqual(state(sims[0]!));
      for (const sim of sims) {
        sim.tick();
        sim.tick();
      }
    }
  });
it("keeps a stalled instruction identity and retires flushed instructions", () => {
  const frames = hardwareTrace(buildPipelineCpu());
  const { cycles, paths } = instructionPaths(frames);
  expect(frames[54]?.forwarding).toEqual(["B from WB"]);
  expect(frames[55]?.forwarding).toEqual(["B from MEM"]);
  expect(cycles[52]![1]).toBe(cycles[53]![1]);
  expect(cycles[54]![2]).toBe(cycles[52]![1]);
  expect(paths.some((path) => path.at(-1)?.state === "flushed")).toBe(true);
  expect(paths.every((path) => path.every((step) => step.word === path[0]!.word))).toBe(true);
});
