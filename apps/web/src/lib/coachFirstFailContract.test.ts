import { describe, expect, it } from "vitest";
import { coachFirstFail, missionById, checkMission } from "./missions";

describe("first-fail coach (Steam review soft language)", () => {
  it("names NOT placement on empty blink board", () => {
    const m = missionById("sf.blink")!;
    const check = checkMission(
      m,
      [
        { id: "a", typeId: "C-INPUT", x: 0, y: 0, label: "A" },
        { id: "y", typeId: "C-LED", x: 80, y: 0, label: "Y" },
      ] as never[],
      [] as never[],
    );
    expect(check.ok).toBe(false);
    const line = coachFirstFail(check, m);
    expect(line.toLowerCase()).toMatch(/not|wire|place|first light/);
    expect(line.length).toBeGreaterThan(20);
  });

  it("budget fail is explicit", () => {
    const line = coachFirstFail(
      { ok: false, budgetFail: true, message: "over", rows: [], passed: 0, total: 1 } as never,
      missionById("sf.and"),
    );
    expect(line.toLowerCase()).toMatch(/remove unused gates|area|delay|wall/);
  });

  it("missing labels coach before truth table trust", () => {
    const line = coachFirstFail(
      {
        ok: false,
        missingInputs: ["A"],
        missingOutputs: [],
        message: "Label inputs: A",
        rows: [],
        passed: 0,
        total: 2,
      } as never,
      missionById("sf.blink"),
    );
    expect(line.toLowerCase()).toMatch(/label/);
  });
});
