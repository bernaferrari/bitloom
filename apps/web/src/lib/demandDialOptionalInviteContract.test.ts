import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { livingDeviceGuide } from "./livingDeviceGuide";

describe("Demand Dial optional invitation (not FOMO)", () => {
  it("raise-demand guide copy is optional invitation EN+pt-BR", () => {
    for (const loc of ["en", "pt-BR"] as const) {
      expect(t("living.demandRaise", loc).toLowerCase()).toMatch(
        /optional|opcional|when ready|quando quiser/,
      );
      expect(t("living.raiseDemandGuideBlurb", loc).toLowerCase()).toMatch(
        /optional|opcional|invitation|convite/,
      );
      expect(t("living.raiseDemandGuideBlurb", loc).toLowerCase()).not.toMatch(
        /\bmust\b|\bprecisa\b.*timer|fomo timer/,
      );
      expect(t("living.coachFirstGlowBlurb", loc).toLowerCase()).toMatch(/optional|opcional|fomo/);
    }
    expect(t("living.demandRaise", "en")).not.toBe(t("living.demandRaise", "pt-BR"));
  });

  it("first-glow path still offers raise_demand after coverage at demand 0", () => {
    const tip = livingDeviceGuide({
      locale: "en",
      living: {
        litCount: 1,
        coverageMet: true,
        flowing: false,
        emitterCount: 1,
        starved: false,
      } as never,
      demandLevel: 0,
      simRunning: true,
      seen: new Set(["first_glow"]),
      missionId: "sf.mux21",
    });
    expect(tip?.kind).toBe("raise_demand");
    expect(tip?.blurb.toLowerCase()).toMatch(/optional|invitation/);
  });
});
