
import { describe, expect, it } from "vitest";
import { emptyStuck, noteMissionCheckFail, stuckThreshold } from "./steamBridge";
import { coachFirstFail, missionById } from "./missions";

describe("review-risk helpers", () => {
  it("stuck threshold trips after repeated identical fails", () => {
    let s = emptyStuck();
    const id = "sf.blink";
    const sig = "row0:Y";
    s = noteMissionCheckFail(s, id, sig);
    s = noteMissionCheckFail(s, id, sig);
    expect(stuckThreshold(s)).toBe(false);
    s = noteMissionCheckFail(s, id, sig);
    expect(stuckThreshold(s)).toBe(true);
    expect(s.fails).toBeGreaterThanOrEqual(3);
  });

  it("coachFirstFail names missing structure on empty blink", () => {
    const m = missionById("sf.blink")!;
    const msg = coachFirstFail(
      {
        ok: false,
        missingInputs: ["A"],
        missingOutputs: ["Y"],
        rows: [],
        passed: 0,
        total: 2,
        message: "Label inputs: A",
      } as never,
      m,
    );
    expect(msg.toLowerCase()).toMatch(/label|input|output|wire|place|a|y|not/);
  });
});
