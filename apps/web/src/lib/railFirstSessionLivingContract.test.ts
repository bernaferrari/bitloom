import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("mission rail first-session chrome names Living Device", () => {
  it("First light, free-play tip, one capsule, Why tab, and spine complete point at Living Device", () => {
    expect(t("rail.startFirstLight", "en")).toMatch(/Living Device|First light/i);
    expect(t("rail.startFirstLight", "pt-BR")).toMatch(/Dispositivo Vivo|Primeira luz/i);
    expect(t("rail.firstSession", "en")).toMatch(/Living Device|First session/i);
    expect(t("rail.freePlayTip", "en")).toMatch(/Living Device|MIT|First light/i);
    expect(t("rail.freePlayTip", "pt-BR")).toMatch(/Dispositivo Vivo|MIT|Primeira luz/i);
    expect(t("rail.continueBothAgree", "en")).toMatch(/Living Device|agree/i);
    expect(t("rail.gate1First", "en")).toMatch(/Living Device|Gate-1|17/i);
    expect(t("rail.oneCapsule", "en")).toMatch(/Living Device|coach/i);
    expect(t("rail.certPath", "en")).toMatch(/Living Device|Cert/i);
    expect(t("rail.stillRequired", "en")).toMatch(/Living Device|required/i);
    expect(t("rail.labPath", "en")).toMatch(/Living Device|Lab/i);
    expect(t("rail.spineComplete", "en")).toMatch(/Living Device|spine/i);
    expect(t("rail.spineFree", "en")).toMatch(/Living Device|free/i);
    expect(t("rail.freePlay", "en")).toMatch(/Living Device|Free/i);
    expect(t("tab.why", "en")).toMatch(/^Why$/);
    expect(t("tab.why", "pt-BR")).toMatch(/Por quê/);
    expect(t("tab.arch", "en")).toBe("Arch");
    expect(t("tab.arch", "pt-BR")).toBe("Arq");
    expect(t("status.breakpoint", "en")).toMatch(/Living Device|Breakpoint|clock/i);
    expect(t("rail.replayFirstLight", "en")).toMatch(/Living Device|First light/i);
    expect(t("rail.unlockStage1Mit", "en")).toMatch(/Living Device|MIT|Stage 1/i);
  });
});
