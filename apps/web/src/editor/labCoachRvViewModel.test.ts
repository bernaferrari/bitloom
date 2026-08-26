import { describe, expect, it } from "vitest";
import {
  labCoachBranchLabel,
  labCoachPinLabel,
  labCoachRvFunctHeading,
  labCoachRvHeading,
  labCoachRvLaneClass,
  labCoachRvLaneName,
} from "./labCoachRvViewModel";

describe("lab coach RV leftovers", () => {
  it("keeps headings, pin labels, and lane chips", () => {
    expect(labCoachRvHeading("ALU", "xor")).toBe("ALU · xor");
    expect(labCoachRvFunctHeading("add")).toBe("RV · add");
    expect(labCoachPinLabel("S", 1)).toBe("S=1");
    expect(labCoachRvLaneClass(true)).toContain("cs-chip--on");
    expect(labCoachRvLaneName(0)).toBe("xor");
    expect(labCoachRvLaneName(1)).toBe("or");
    expect(labCoachBranchLabel()).toBe("branch");
  });
});
