import { describe, expect, it } from "vitest";
import {
  buildMetaSnap,
  forceMetaSample,
  initialMetaState,
  isMetaCoachMission,
  stepMetaClock,
  toggleAsync,
} from "./metaCoach";

describe("metastability two-flop coach", () => {
  it("force M and resolve path", () => {
    let s = initialMetaState();
    s = forceMetaSample(s);
    expect(s.ff1).toBe("M");
    expect(s.phase).toBe("sample_meta");
    s = stepMetaClock(s, () => 0.9);
    expect(s.ff1 === "0" || s.ff1 === "1").toBe(true);
  });

  it("async toggle arms risk", () => {
    let s = initialMetaState();
    s = toggleAsync(s);
    expect(s.asyncIn).toBe(true);
    expect(s.risk).toBe(true);
    const snap = buildMetaSnap(s);
    expect(snap.whyTwo).toMatch(/Two FF/i);
  });

  it("mission gate", () => {
    expect(isMetaCoachMission("sf.meta-sync")).toBe(true);
    expect(isMetaCoachMission("sf.and")).toBe(false);
  });
});
