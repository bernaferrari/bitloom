import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("Demand Dial short chrome names Make Chip factory loop", () => {
  it("device blurb, met/starved, empty socket, and coverage point at Make Chip / Living Device", () => {
    expect(t("living.deviceBlurb", "en")).toMatch(/Living Device|Make Chip|demand/i);
    expect(t("living.deviceBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|Make Chip|demanda/i);
    expect(t("living.demandMet", "en")).toMatch(/Make Chip|Flowing|demand/i);
    expect(t("living.demandMet", "pt-BR")).toMatch(/Make Chip|Fluindo|demanda/i);
    expect(t("living.demandStarved", "en")).toMatch(/stamp|bottleneck|Starved|lamp/i);
    expect(t("living.demandStarved", "pt-BR")).toMatch(/carimb|gargalo|Faminto|lâmpad/i);
    expect(t("living.emptySocket", "en")).toMatch(/Make Chip|demand|lamp|stamp/i);
    expect(t("living.emptySocket", "pt-BR")).toMatch(/Make Chip|demanda|lâmpad|carimb/i);
    expect(t("living.coachFlowingGoal", "en")).toMatch(/Make Chip|Flowing/i);
    expect(t("living.coachStarvedGoal", "en")).toMatch(/stamp|starved|light/i);
    expect(t("living.clearDemandNudgeGoal", "en")).toMatch(/Make Chip|Demand/i);
    expect(t("living.clearDemandNudgeBlurb", "en")).toMatch(/Demand Dial|Make Chip|stamp/i);
    expect(t("living.clearDemandNudgeBlurb", "pt-BR")).toMatch(/Demanda|Make Chip|carimb/i);
    expect(t("living.coverage", "en")).toMatch(/Living Device|emitters|demand/i);
    expect(t("living.coverage", "pt-BR")).toMatch(/Dispositivo Vivo|emissores|demanda/i);
    // max demand still points at Make Chip (deck checklist)
    expect(t("living.demandMaxHint", "en")).toMatch(/Make Chip|Computer/i);
  });
});
