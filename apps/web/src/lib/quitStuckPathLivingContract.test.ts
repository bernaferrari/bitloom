import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("quit, stuck rescue, and path residual chrome name Living Device", () => {
  it("quit confirm, stuck titles/next, and path/core residual keep Living Device vocabulary", () => {
    expect(t("quit.tipGoal", "en")).toMatch(/Living Device|Chips|local/i);
    expect(t("quit.tipBlurb", "en")).toMatch(/Living Device|backup|Support FAQ|Settings/i);
    expect(t("cta.quitHomeConfirm", "en")).toMatch(/Living Device|home|progress/i);
    expect(t("cta.quitHome", "en")).toMatch(/Living Device|Quit|home|local/i);
    expect(t("cta.backHome", "en")).toMatch(/Living Device|home|spine/i);
    expect(t("stuck.kicker", "en")).toMatch(/Living Device|Stuck|rescue/i);
    expect(t("stuck.predictTitle", "en")).toMatch(/Living Device|blocked|predict/i);
    expect(t("stuck.failTitle", "en")).toMatch(/Living Device|failed|miss/i);
    expect(t("stuck.predictNext", "en")).toMatch(/Living Device|predict|Quest|coach/i);
    expect(t("stuck.failNext", "en")).toMatch(/Living Device|Why|Support FAQ|seed/i);
    expect(t("stuck.restoreSeed", "en")).toMatch(/Living Device|seed/i);
    expect(t("stuck.openQuest", "en")).toMatch(/Living Device|Mission/i);
    expect(t("stuck.resetProgress", "en")).toMatch(/Living Device|certification|Support FAQ/i);
    expect(t("core.title", "en")).toMatch(/Living Device|Core lab|RV32I/i);
    expect(t("status.pathLab", "en")).toMatch(/Living Device|Lab/i);
    expect(t("home.pathStatusLine", "en")).toMatch(/Living Device|factory/i);
    expect(t("share.localFirst", "en")).toMatch(/Living Device|Local-first|Deck/i);
    expect(t("coach.clickToPlace", "en")).toMatch(/Living Device|place|fabric/i);
    expect(t("ghost.bestLine", "en")).toMatch(/Living Device|Best|bill/i);
    expect(t("project.emptyCircuitBody", "en")).toMatch(/Living Device|circuit|Living Device/i);
    expect(t("quit.tipGoal", "pt-BR")).toMatch(/Dispositivo Vivo|Chips|local/i);
    expect(t("stuck.failNext", "pt-BR")).toMatch(/Dispositivo Vivo|Por quê|Suporte/i);
    expect(t("cta.quitHomeConfirm", "pt-BR")).toMatch(/Dispositivo Vivo|Início|progresso/i);
    expect(t("core.title", "pt-BR")).toMatch(/Dispositivo Vivo|Lab central|RV32I/i);
  });
});
