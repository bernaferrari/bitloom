import { describe, expect, it } from "vitest";
import {
  labCoachAluLaneClass,
  labCoachAluLaneIndex,
  labCoachPinLabel,
  labCoachShowAluCout,
} from "./labCoachMemAluView";

describe("lab coach mem/ALU leftovers", () => {
  it("keeps pin labels, ADD-only Cout, and lane class", () => {
    expect(labCoachPinLabel("Q", 1)).toBe("Q=1");
    expect(labCoachPinLabel("WE", 0)).toBe("WE=0");
    expect(labCoachShowAluCout(3)).toBe(true);
    expect(labCoachShowAluCout(2)).toBe(false);
    expect(labCoachAluLaneClass(true)).toContain("cs-chip--on");
    expect(labCoachAluLaneIndex(3)).toBe(3);
  });
});
