import { describe, expect, it } from "vitest";
import { SIGNAL_FOUNDRY } from "./foundryCurriculum";

describe("foundry capsule Living Device blurbs lead with Law:", () => {
  it("no instructional Living Device blurb lacks Law: prefix; hazard goals keep Law", () => {
    const blurbs = SIGNAL_FOUNDRY.map((c) => c.blurb).filter((b): b is string => Boolean(b));
    const living = blurbs.filter((b) => /Living Device/i.test(b));
    expect(living.length).toBeGreaterThan(80);
    for (const b of living) {
      expect(b, b.slice(0, 60)).toMatch(/^Law:/);
    }
    const blob = living.join("\n");
    expect(blob).toMatch(/mux|writeback|one-hot|hazard|forward|stall/i);
  });
});
