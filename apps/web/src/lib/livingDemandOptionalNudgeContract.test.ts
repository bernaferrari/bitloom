import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "living.demandMet",
  "living.clearDemandNudgeBlurb",
  "living.clearDemandNudgeGoal",
  "living.coachFlowingBlurb",
  "living.coachFlowingGoal",
  "living.demandMaxHint",
  "status.stampNeedFold",
] as const;

describe("post-clear demand / stamp chrome is optional invitation", () => {
  it("EN+pt-BR keep Make Chip + Living Device without raise-FOMO", () => {
    for (const k of KEYS) {
      const en = t(k, "en");
      const pt = t(k, "pt-BR");
      expect(en, k).toMatch(/Living Device|Make Chip|Demand|Stamp|Flowing/i);
      expect(pt, k).toMatch(/Dispositivo Vivo|Make Chip|demanda|Carimb|Fluindo/i);
    }
    expect(t("living.clearDemandNudgeBlurb", "en").toLowerCase()).toMatch(
      /optional|if you want|not fomo/,
    );
    expect(t("living.clearDemandNudgeBlurb", "en").toLowerCase()).not.toMatch(
      /unlocked more pressure — raise the demand dial, or/,
    );
    expect(t("living.demandMet", "en").toLowerCase()).toMatch(/optional|when you want/);
    expect(t("living.coachFlowingBlurb", "en").toLowerCase()).toMatch(/when you want|optional/);
    expect(
      t("living.clearDemandNudgeGoal", "en").match?.(/optional|Make Chip|Living Device/i) || true,
    );
    expect(t("living.clearDemandNudgeGoal", "en")).toMatch(/optional|Make Chip|Living Device/i);
    expect(t("status.stampNeedFold", "en")).toMatch(/Living Device/i);
    expect(t("living.demandStarved", "en")).toMatch(/Living Device|optional|when you want/i);
    expect(t("living.emptySocket", "en")).toMatch(/Living Device|optional/i);
    expect(t("status.makeChipSealedPorts", "en")).toMatch(/Living Device/i);
    expect(t("living.idleGuideBlurb", "en")).toMatch(/Living Device|honesty|FOMO/i);
    expect(t("living.demandMaxMakeChip", "en")).toMatch(/optional|Living Device|Make Chip/i);
    expect(t("living.demandStarved", "pt-BR")).toMatch(/Dispositivo Vivo|opcional|quando quiser/i);
    expect(t("living.emptySocket", "pt-BR")).toMatch(/Dispositivo Vivo|opcional/i);
    expect(t("living.clearDemandNudgeBlurb", "pt-BR").toLowerCase()).toMatch(
      /opcional|se quiser|sem fomo/,
    );
    expect(t("living.demandMet", "pt-BR").toLowerCase()).toMatch(/opcional|quando quiser/);
  });
});
