import { describe, expect, it } from "vitest";
import { notTipForMission } from "./notTip";

const SAMPLE = [
  "sf.blink",
  "sf.and",
  "sf.mux21",
  "sf.half-add",
  "sf.or-cover",
  "sf.tri-state",
  "sf.static-hazard",
  "sf.dynamic-hazard",
  "sf.mealy-moore",
  "sf.branch-predict",
  "sf.open-drain",
  "sf.noise-fanout",
] as const;

describe("notTip teaching blurbs lead with Law/Lei on Living Device", () => {
  it("long stuck-tip blurbs prefix Law:/Lei: without breaking equations", () => {
    for (const id of SAMPLE) {
      const en = notTipForMission(id, "en");
      const pt = notTipForMission(id, "pt-BR");
      if (!en || !pt) continue;
      expect(en.blurb.length, id).toBeGreaterThan(20);
      expect(en.blurb, id).toMatch(/^Law:/);
      expect(en.blurb, id).toMatch(/Living Device/);
      expect(pt.blurb, id).toMatch(/^Lei:/);
      expect(pt.blurb, id).toMatch(/Dispositivo Vivo/);
      // goals stay equation-short when they are identities
      if (/^[A-Z0-9 =()·'f]+$/i.test(en.goal.replace(/\s/g, "")) || en.goal.length < 24) {
        expect(en.goal, id).not.toMatch(/^Law:/);
      }
    }
    const blink = notTipForMission("sf.blink", "en")!;
    expect(blink.goal).toMatch(/NOT/i);
    expect(blink.blurb).not.toMatch(/^One wire in/);
  });
});
