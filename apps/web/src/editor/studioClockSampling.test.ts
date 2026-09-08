import { describe, expect, it } from "vitest";
import { applyStepClockEdge } from "./studioFoundryActions";
import { tickSequentialWave } from "./studioBoardActions";
import { analyzeEdgeTiming, pushEdgeWaveSample, type EdgeWaveSample } from "../lib/foundryFloor";

describe("sequential sampling completion", () => {
  it("does not claim setup/hold success for a counter without measured D signals", () => {
    expect(
      analyzeEdgeTiming([{ t: 1, edge: "rise", values: { CLK: "1", Q0: "1", Q1: "0" } }]).code,
    ).toBe("need_signals");
  });

  it("waits for pre-edge and post-edge simulation before recording measured output", async () => {
    const before = Promise.withResolvers<void>();
    const after = Promise.withResolvers<void>();
    let runs = 0;
    let phase = "0";
    let q = "0";
    let wave: EdgeWaveSample[] = [];
    const step = applyStepClockEdge({
      locale: "en",
      clockPhase: phase,
      simRunning: true,
      setSimRunning: () => {},
      runSim: async () => {
        if (++runs === 1) await before.promise;
        else {
          await after.promise;
          q = "1";
        }
      },
      sample: () => ({ CLK: phase, D: "1", Q: q }),
      setClockPhase: (next) => {
        phase = next;
      },
      edgeWave: () => wave,
      setEdgeWave: (update) => {
        wave = update(wave);
      },
      setStatus: () => {},
    });
    expect(phase).toBe("0");
    expect(wave).toEqual([]);
    before.resolve();
    await Promise.resolve();
    await Promise.resolve();
    expect(phase).toBe("1");
    expect(wave).toEqual([]);
    after.resolve();
    await step;
    expect(wave).toHaveLength(1);
    expect(wave[0]?.values).toMatchObject({ CLK: "1", D: "1", Q: "1" });
  });

  it("does not advance or manufacture a trace after a failed preparation", async () => {
    let phase = "0";
    let samples = 0;
    await applyStepClockEdge({
      locale: "en",
      clockPhase: phase,
      simRunning: false,
      setSimRunning: () => {},
      runSim: async () => false,
      sample: () => {
        samples++;
        return {};
      },
      setClockPhase: (next) => {
        phase = next;
      },
      edgeWave: () => [],
      setEdgeWave: () => {
        throw new Error("unexpected trace");
      },
      setStatus: () => {},
    });
    expect(phase).toBe("0");
    expect(samples).toBe(0);
  });

  it("starts a new trace only after the current simulation finishes, without inventing D", async () => {
    const done = Promise.withResolvers<void>();
    let q = "0";
    let wave: EdgeWaveSample[] = [{ t: 9, edge: "tick", values: { Q: "0" } }];
    const restart = tickSequentialWave({
      simRunning: true,
      setSimRunning: () => {},
      runSim: async () => {
        await done.promise;
        q = "1";
      },
      sample: () => ({ Q: q }),
      clockPhase: () => "0",
      setEdgeWave: (update) => {
        wave = update(wave);
      },
      pushSample: pushEdgeWaveSample,
    });
    expect(wave[0]?.t).toBe(9);
    done.resolve();
    await restart;
    expect(wave).toEqual([{ t: 1, edge: "tick", values: { Q: "1", CLK: "0" } }]);
  });
});
