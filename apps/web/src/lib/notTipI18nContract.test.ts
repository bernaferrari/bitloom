import { describe, expect, it } from "vitest";
import { notTipForMission } from "./notTip";
import { labCoachDockAllowed } from "./labCoachPolicy";

describe("notTip locale overlays", () => {
  it("keeps early dock calm", () => {
    expect(labCoachDockAllowed("sf.blink", 0)).toBe(false);
  });

  it("returns EN by default and distinct pt-BR for openers", () => {
    const en = notTipForMission("sf.blink", "en")!;
    const pt = notTipForMission("sf.blink", "pt-BR")!;
    expect(en.goal).toMatch(/NOT/i);
    expect(pt.title.toLowerCase()).toMatch(/luz|primeir/);
    expect(pt.place.toLowerCase()).toMatch(/coloque|entre/);
    expect(pt.blurb).not.toEqual(en.blurb);

    const andPt = notTipForMission("sf.and", "pt-BR")!;
    expect(andPt.truth).toMatch(/Y=1/);
    expect(andPt.place.toLowerCase()).toMatch(/coloque|ligue|and/);

    // tests without locale stay EN
    expect(notTipForMission("sf.blink")!.title).toEqual(en.title);
  });

  it("covers full foundry spine in both locales", () => {
    const ids = [
      "sf.blink",
      "sf.and",
      "sf.mux21",
      "sf.half-add",
      "sf.full-add",
      "sf.gate1-boss",
      "sf.rv32i-sum",
      "sf.cmos-inv",
    ];
    for (const id of ids) {
      expect(notTipForMission(id, "en"), id).toBeTruthy();
      expect(notTipForMission(id, "pt-BR"), id).toBeTruthy();
      expect(notTipForMission(id, "pt-BR")!.goal.length).toBeGreaterThan(2);
    }
  });

  it("high-traffic PT tips are not leftover English sentences", () => {
    for (const id of [
      "sf.blink",
      "sf.and",
      "sf.alu-or",
      "sf.counter4",
      "sf.alu-w4",
      "sf.rv32i-build",
      "sf.branch-pc",
      "sf.cmos-inv",
      "sf.setup-hold",
      "sf.datapath1",
    ] as const) {
      const pt = notTipForMission(id, "pt-BR");
      if (!pt) continue;
      expect(pt.goal, id).not.toMatch(/\bthe\b|\bwith\b|\bneeds\b|\bshould\b/i);
      expect(pt.blurb, id).not.toMatch(/\bthe\b \w+ \bof\b/i);
      expect(pt.goal, id).not.toMatch(/Ligue the spine/);
    }
  });

  it("PT map covers every mission that has an EN tip", () => {
    // notTipForMission returns null only when no tip exists at all
    const sample = ["sf.blink", "sf.mux21", "sf.half-add", "sf.regfile2", "sf.pipe-hazard"];
    for (const id of sample) {
      const en = notTipForMission(id, "en");
      const pt = notTipForMission(id, "pt-BR");
      if (!en) continue;
      expect(pt, id).toBeTruthy();
      expect(pt!.title, id).not.toEqual("");
      // at least one field should differ for real overlays
      const changed =
        pt!.title !== en.title ||
        pt!.goal !== en.goal ||
        pt!.blurb !== en.blurb ||
        pt!.truth !== en.truth ||
        pt!.place !== en.place;
      expect(changed, id).toBe(true);
    }
  });
});
