import { describe, expect, it } from "vitest";
import {
  bitChip,
  counterResetNote,
  counterWrapNote,
  dpActiveAttr,
  edgeClockStatus,
  edgeLastOp,
  edgeResetNote,
  edgeRiseNote,
  rippleMaxNote,
  showCntCoach,
  showDpCoach,
  showEdgeCoach,
  showHdlCoach,
  showRipCoach,
} from "./labCoachPathBackModel";

describe("labCoachPathBackModel", () => {
  it("gates path-back presentation by tab and snap", () => {
    expect(showDpCoach("dp", { inst: "add" })).toBe(true);
    expect(showDpCoach("dp", null)).toBe(false);
    expect(showCntCoach("cnt", { width: 4 })).toBe(true);
    expect(showCntCoach("edge", { width: 4 })).toBe(false);
    expect(showEdgeCoach("edge", { y: 1 })).toBe(true);
    expect(showRipCoach("rip", { depth: 4 })).toBe(true);
    expect(showHdlCoach("hdl", { caseId: "and" })).toBe(true);
    expect(showHdlCoach("hdl", null)).toBe(false);
  });

  it("formats path-back copy leftovers", () => {
    expect(dpActiveAttr(true)).toBe("1");
    expect(dpActiveAttr(false)).toBe("0");
    expect(counterResetNote()).toMatch(/reset/i);
    expect(counterWrapNote()).toMatch(/wrap/i);
    expect(edgeClockStatus(true)).toMatch(/pulse/i);
    expect(edgeLastOp(false)).toBe("sampled");
    expect(edgeResetNote()).toMatch(/reset/i);
    expect(edgeRiseNote()).toMatch(/rose/i);
    expect(rippleMaxNote()).toMatch(/Cout/i);
    expect(bitChip("b", 2, "1")).toBe("b2=1");
  });
});
