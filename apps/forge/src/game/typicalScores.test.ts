import { describe, expect, it } from "vitest";
import { LEVELS, levelById } from "./levels";
import { binIndex, hash01, resetTypicalSamples, histogramOf, metricOf, productOf, referenceProject, measureCircuit, scoredMetric, spreadOf, typicalSamples } from "./typicalScores";
import { scoreOf } from "./score";
import { Engine } from "../sim/engine";

describe("typical solutions (the seeded histogram data)", () => {
  it("is deterministic: the same samples every time, from the same hash", () => {
    const xor = levelById("xor")!;
    expect(hash01("xor:0000")).toBe(hash01("xor:0000"));
    const a = JSON.stringify(typicalSamples(xor));
    // a fresh build (not the cache) gives exactly the same community
    resetTypicalSamples();
    const again = JSON.stringify(typicalSamples(xor));
    expect(again).toBe(a);
  });

  it("always contains the reference solution, at par, and nothing better than it", () => {
    let measured = 0;
    for (const level of LEVELS) {
      const samples = typicalSamples(level);
      if (!samples) continue;
      measured++;
      const ref = measureCircuit(referenceProject(level));
      expect(samples.some((s) => s.gates === ref.gates && s.ps === ref.ps), level.id).toBe(true);
      // every variation adds gates: no typical solution beats the reference on gates
      expect(Math.min(...samples.map((s) => s.gates)), level.id).toBe(ref.gates);
      const e = new Engine();
      const p = referenceProject(level);
      e.compile(p, p.main);
      expect(scoreOf(level, e.stats()), level.id).toBe(level.par);
    }
    expect(measured).toBeGreaterThan(70);
  });

  it("has no data where nothing is comparable: the first wire, CPUs, the GPU frame", () => {
    for (const id of ["wire", "minibeta", "render"]) expect(typicalSamples(levelById(id)!), id).toBeNull();
  });

  it("looks like a community: a few hundred solutions, the reference the most common, a tail of worse ones", () => {
    const samples = typicalSamples(levelById("xor")!)!;
    const total = samples.reduce((n, s) => n + s.count, 0);
    expect(total).toBeGreaterThan(200);
    const ref = samples.find((s) => s.gates === 4)!;
    expect(Math.max(...samples.map((s) => s.count))).toBe(ref.count);
    expect(Math.max(...samples.map((s) => s.gates))).toBeGreaterThan(8);
  });

  it("bins weighted values like the server does and clips the long tail", () => {
    const h = histogramOf([{ v: 4, n: 50 }, { v: 5, n: 30 }, { v: 6, n: 15 }, { v: 40, n: 1 }], 10);
    expect(h.bins.reduce((n, b) => n + b.count, 0)).toBe(96);
    expect(h.overflow).toBe(true);
    expect(h.bins[0]).toEqual({ lo: 4, hi: 4, count: 50 });
    expect(binIndex(h, 40)).toBe(h.bins.length - 1);
    expect(binIndex(h, 1)).toBe(0);
    expect(histogramOf([]).bins).toEqual([]);
  });

  it("marks the player and counts how many typical solutions they beat", () => {
    const samples = [
      { gates: 4, ps: 30, count: 60 },
      { gates: 6, ps: 50, count: 30 },
      { gates: 8, ps: 70, count: 10 },
    ];
    const s = spreadOf(samples, { gates: 5, ps: 30 });
    expect(s.total).toBe(100);
    expect(s.better.gates).toBe(40);
    expect(s.better.delay).toBe(40);
    expect(metricOf({ gates: 5, ps: 30 }, "product")).toBe(productOf({ gates: 5, ps: 30 }));
    expect(s.better.product).toBe(40);
    expect(spreadOf(samples, { gates: 3, ps: 20 }).better.gates).toBe(100);
  });

  it("highlights the measure each puzzle is scored on", () => {
    expect(scoredMetric(levelById("xor")!)).toBe("gates");
    expect(scoredMetric(levelById("carry4")!)).toBe("delay");
    expect(scoredMetric(levelById("render")!)).toBe("product");
  });
});
