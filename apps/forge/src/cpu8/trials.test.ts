// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { gradeProgram } from "./grade";
import { rememberProgram, resumeProgram } from "./progress";
import { TRIALS, meetsTarget, readRecord, saveRecord } from "./trials";

beforeEach(() => localStorage.clear());

describe("speed trials", () => {
  it.each(TRIALS)("starts with working code and has a faster solution in $id", (trial) => {
    const baseline = gradeProgram(trial.starter, trial);
    const fast = gradeProgram(trial.reference, trial);
    expect(baseline.pass).toBe(true);
    expect(meetsTarget(baseline, trial)).toBe(false);
    expect(meetsTarget(fast, trial)).toBe(true);
    expect(fast.steps).toBeLessThan(baseline.steps);
    expect(meetsTarget({ ...fast, size: fast.size + 1 }, trial)).toBe(false);
    expect(meetsTarget({ ...fast, pass: false }, trial)).toBe(false);
  });

  it("keeps a qualifying solution when a later run is slower, longer, or wrong", () => {
    const t = TRIALS[0]!;
    const g = gradeProgram(t.reference, t);
    const best = saveRecord(t.id, t.reference, g, null, t.par);
    expect(best?.src).toBe(t.reference);
    for (const change of [{ steps: 500 }, { steps: 1, size: 50 }, { steps: 1, pass: false }]) {
      expect(saveRecord(t.id, "worse", { ...g, ...change }, best, t.par)).toEqual(best);
      expect(readRecord(t.id)).toEqual(best);
    }
  });

  it("reopens only an available program, falling back after progression is reset", () => {
    const ids = ["echo", "add2", "countdown"];
    rememberProgram("countdown");
    expect(resumeProgram(ids, ["done", "open", "locked"])).toBe(1);
    expect(resumeProgram(ids, ["done", "done", "done"])).toBe(2);
    rememberProgram("unknown");
    expect(resumeProgram(ids, ["done", "open", "locked"])).toBe(1);
  });
});
