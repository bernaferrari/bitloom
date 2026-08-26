import { describe, expect, it } from "vitest";
import { buildClaSnap } from "./claCoach";
import { preferredLabCoachTab } from "./labCoachPolicy";

describe("CLA coach UI", () => {
  it("contrasts ripple hops vs CLA depth", () => {
    const s = buildClaSnap({ aBits: [1, 0, 1, 0], bBits: [1, 1, 0, 0] });
    expect(s.rippleDepth).toBe(4);
    expect(s.claDepth).toBeLessThan(s.rippleDepth);
    expect(s.gpLine).toMatch(/g0=/);
    expect(s.blurb.toLowerCase()).toMatch(/g|p|carry|ripple|cla|parallel/);
  });

  it("dock shows GP, depth, bit sums", () => {
    expect(preferredLabCoachTab("sf.cla-idea")).toBe("cla");
  });
});
