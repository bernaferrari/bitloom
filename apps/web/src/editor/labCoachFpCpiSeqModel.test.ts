import { describe, expect, it } from "vitest";
import {
  fpChip,
  fpFieldBits,
  nextCpiFormula,
  nextFpCaseLabel,
  seqBlurbKey,
  seqCaptureStatus,
  showCpiCoach,
  showFpCoach,
  showSeqCoach,
} from "./labCoachFpCpiSeqModel";

describe("labCoachFpCpiSeqModel", () => {
  it("gates fp/cpi/seq presentation by tab and snap", () => {
    expect(showFpCoach("fp", { c: { id: "neg_vs_pos" } })).toBe(true);
    expect(showFpCoach("fp", null)).toBe(false);
    expect(showFpCoach("cpi", { c: { id: "neg_vs_pos" } })).toBe(false);
    expect(showCpiCoach("cpi", { scenario: "alu" })).toBe(true);
    expect(showCpiCoach("cpi", null)).toBe(false);
    expect(showCpiCoach("fp", { scenario: "alu" })).toBe(false);
    expect(showSeqCoach("seq")).toBe(true);
    expect(showSeqCoach("fp")).toBe(false);
  });

  it("resolves seq copy and fp/seq chip labels", () => {
    expect(seqBlurbKey(true)).toBe("coach.seq.dMatchesQ");
    expect(seqBlurbKey(false)).toBe("coach.seq.dDiffersQ");
    expect(fpChip("A", "1.0")).toBe("A=1.0");
    expect(seqCaptureStatus("captured {q}", 1)).toBe("captured 1");
    expect(fpFieldBits({ s: "0", e: "100", f: "1" })).toEqual({ s: "0", e: "100", f: "1" });
    expect(nextFpCaseLabel("neg_vs_pos")).toBeTruthy();
    expect(nextCpiFormula("ideal")).toBeTruthy();
  });
});

