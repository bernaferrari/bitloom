import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "living.simOffHint",
  "living.emptySocket",
  "living.demandStarved",
  "living.stampGuideBlurb",
  "living.raiseDemandGuideBlurb",
  "living.idleGuideBlurb",
  "living.coachStarvedGoal",
  "living.coachStarvedBlurb",
  "living.clearDemandNudgeBlurb",
  "living.deviceBlurb",
  "living.demandLabel",
  "why.thisValue",
  "debug.whyValue",
  "clear.whyHolds",
  "clear.reviewBoard",
  "clear.foldHint",
  "clear.missionCleared",
  "clear.nextLabBeat",
  "toast.makeChipGoal",
  "stuck.openQuest",
] as const;

describe("living/clear/why stranger tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for sim-off dark fabric, optional demand, causal why", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("living.simOffHint", "en")).toMatch(/sim off|wire a lamp/i);
    expect(t("living.idleGuideBlurb", "en")).toMatch(/not a FOMO meter|honesty fabric/i);
    expect(t("clear.missionCleared", "en")).toMatch(/held the law/i);
    expect(t("living.emptySocket", "en").toLowerCase()).toMatch(/optional/);
    expect(t("why.thisValue", "pt-BR")).toMatch(/proveniência|Por que este valor/i);
    expect(t("stuck.openQuest", "pt-BR")).toMatch(/Missão|coach/i);
  });
});
