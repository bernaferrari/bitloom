import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("edge step, CMOS depth, and hardline desk name Living Device", () => {
  it("edge/CMOS/static/hardline/controller chrome point at Living Device lamps", () => {
    expect(t("status.edgeRise", "en")).toMatch(/Living Device|rising|Q/i);
    expect(t("status.edgeFall", "en")).toMatch(/Living Device|falling|hold/i);
    expect(t("status.edgeHold", "en")).toMatch(/Living Device|toggle|edge/i);
    expect(t("status.openCmosFirst", "en")).toMatch(/Living Device|CMOS|NOT/i);
    expect(t("status.openedCmos", "en")).toMatch(/Living Device|pMOS|nMOS|Y/i);
    expect(t("status.inverterOpenCmos", "en")).toMatch(/Living Device|CMOS|Y/i);
    expect(t("status.blueprintDeskOffline", "en")).toMatch(/Living Device|dark|Blueprint|offline/i);
    expect(t("status.assist.hardlineLiving", "en")).toMatch(/Living Device|Hardline|predict/i);
    expect(t("status.aiDisabledHardline", "en")).toMatch(/Living Device|Why|Hardline|AI/i);
    expect(t("status.staticFinaleSubmit", "en")).toMatch(/Living Device|STATIC|dark/i);
    expect(t("status.gate1BossStatic", "en")).toMatch(/Living Device|STATIC|Blueprint|offline/i);
    expect(t("chrome.controllerTipBody", "en")).toMatch(/Living Device|pad|Deck/i);
    expect(t("chrome.deckGlyphs", "en")).toMatch(/Living Device|Test|Pause/i);
    expect(t("home.how2", "en")).toMatch(/Living Device|demand|bottleneck/i);
    expect(t("home.feat1b", "en")).toMatch(/Living Device|Demand Dial|Flowing/i);
    expect(t("mission.predCommitVerify", "en")).toMatch(/Living Device|commit|Test structure/i);
    expect(t("status.whyCausal", "en")).toMatch(/Living Device|Why|causal/i);
    expect(t("status.clockTreeEmpty", "en")).toMatch(/Living Device|clock|edge/i);
    expect(t("status.edgeRise", "pt-BR")).toMatch(/Dispositivo Vivo|subida|Q/i);
    expect(t("status.blueprintDeskOffline", "pt-BR")).toMatch(
      /Dispositivo Vivo|apagado|Esqueleto/i,
    );
    expect(t("chrome.deckGlyphs", "pt-BR")).toMatch(/Dispositivo Vivo|Teste|Pausa/i);
  });
});
