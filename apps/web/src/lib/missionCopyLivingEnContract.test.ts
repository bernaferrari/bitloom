import { describe, expect, it } from "vitest";
import { missionCopy } from "./missionCopy";
import { missionById } from "./missions";

const SPINE = [
  "sf.blink",
  "sf.and",
  "sf.half-add",
  "sf.full-add",
  "sf.cmos-inv",
  "sf.reg-hold",
  "sf.mux21",
  "sf.gate1-boss",
  "sf.rv32i-sum",
  "sf.rv32i-build",
  "sf.pipe-hazard",
] as const;

describe("EN mission copy names Living Device on cert spine", () => {
  it("desire/blurb overlays keep MIT law and Living Device honesty for strangers", () => {
    for (const id of SPINE) {
      const m = missionById(id);
      expect(m, id).toBeTruthy();
      const en = missionCopy(id, "en", {
        title: m!.title,
        desire: m!.desire,
        goal: m!.goal,
        blurb: m!.blurb,
      });
      expect(en.desire, id).toMatch(/Living Device/i);
      expect(en.blurb, id).toMatch(/Living Device/i);
      // goals stay equation/law focused when present
      if (m!.goal) expect(en.goal).toBe(m!.goal);
      const pt = missionCopy(id, "pt-BR", {
        title: m!.title,
        desire: m!.desire,
        goal: m!.goal,
        blurb: m!.blurb,
      });
      expect(pt.desire + pt.blurb, id).toMatch(/Dispositivo Vivo/i);
    }
    // first light EN still teaches opposite lamp
    const blink = missionCopy("sf.blink", "en", {
      title: "First light",
      desire: "x",
      goal: "Y = NOT A",
      blurb: "y",
    });
    expect(blink.desire).toMatch(/lamp|Living Device/i);
    expect(blink.blurb).toMatch(/Living Device|inverter|LED/i);
  });
});
