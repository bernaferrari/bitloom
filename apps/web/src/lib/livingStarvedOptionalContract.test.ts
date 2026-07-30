import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { livingDeviceGuide } from "./livingDeviceGuide";

describe("starved fabric guide is optional invitation", () => {
  it("EN+pt-BR starved copy avoids fail/FOMO framing", () => {
    for (const loc of ["en", "pt-BR"] as const) {
      const goal = t("living.coachStarvedGoal", loc);
      const blurb = t("living.coachStarvedBlurb", loc);
      expect(goal + blurb).toMatch(/Living Device|Dispositivo Vivo/i);
      expect(blurb.toLowerCase()).toMatch(/optional|opcional|invitation|convite/);
      expect(blurb.toLowerCase()).not.toMatch(/\bmust\b|\bfomo timer\b/);
      expect(blurb.toLowerCase()).not.toMatch(/\byou failed\b|\bcritical fail\b/);
      expect(t("living.stampGuideBlurb", loc).toLowerCase()).toMatch(
        /when you want|quando quiser|armed|armado/,
      );
    }
  });

  it("guide still offers starved_fabric when coverage unmet at demand≥1", () => {
    const tip = livingDeviceGuide({
      locale: "en",
      living: {
        litCount: 1,
        coverageMet: false,
        flowing: false,
        emitterCount: 1,
        capacityOk: true,
        bottleneck: "emitters",
        starved: true,
      } as never,
      demandLevel: 2,
      simRunning: true,
      seen: new Set(["first_glow"]),
      missionId: "sf.mux21",
    });
    expect(tip?.kind).toBe("starved_fabric");
    expect(tip?.blurb.toLowerCase()).toMatch(/optional|invitation/);
  });
});
