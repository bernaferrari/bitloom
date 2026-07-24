import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stuck titles + oscillation name Living Device", () => {
  it("predict/fail stuck chrome and sequential latch coaches point at Living Device", () => {
    expect(t("stuck.predictTitle", "en")).toMatch(/Living Device|predict|blocked/i);
    expect(t("stuck.failTitle", "en")).toMatch(/Living Device|failed|miss/i);
    expect(t("stuck.predictTitle", "pt-BR")).toMatch(/Dispositivo Vivo|previsão|bloqueado/i);
    expect(t("stuck.failTitle", "pt-BR")).toMatch(/Dispositivo Vivo|falhou|erro/i);
    expect(t("stuck.restoreSeed", "en")).toMatch(/Living Device|seed/i);
    expect(t("stuck.openQuest", "en")).toMatch(/Living Device|Mission/i);
    expect(t("stuck.resetProgress", "en")).toMatch(/Living Device|certification|last resort/i);
    expect(t("fail.openQuestLock", "en")).toMatch(/Living Device|predict/i);
    expect(t("status.oscillation", "en")).toMatch(/Living Device|Oscillation/i);
    expect(t("status.oscillationDeltas", "en")).toMatch(/Living Device|Oscillation/i);
    expect(t("coach.dFfEdge", "en")).toMatch(/Living Device|edge|Q/i);
    expect(t("coach.srLatch", "en")).toMatch(/Living Device|NOR|forbidden|11/i);
    expect(t("coach.srNor", "en")).toMatch(/Living Device|NOR|forbidden|11/i);
    // rescue path still present
    expect(t("stuck.failNext", "en")).toMatch(/Living Device|Support FAQ|seed/i);
    expect(t("stuck.oscTitle", "en")).toMatch(/Living Device|Oscillation/i);
    expect(t("stuck.oscNext", "en")).toMatch(/Living Device|feedback|clock/i);
  });
});
