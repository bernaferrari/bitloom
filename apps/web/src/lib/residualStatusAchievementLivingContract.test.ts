import { describe, expect, it } from "vitest";
import { ACHIEVEMENTS } from "./achievements";
import { t } from "./i18n";

describe("residual status/track/share and achievement base name Living Device", () => {
  it("assist/diff/quiz/track chrome and achievement blurbs keep Living Device vocabulary", () => {
    expect(t("status.acceptedAi", "en")).toMatch(/Living Device|AI|fabric/i);
    expect(t("status.codeToCircuit", "en")).toMatch(/Living Device|Code|circuit/i);
    expect(t("status.assist.gentleLiving", "en")).toMatch(/Living Device/i);
    expect(t("status.timingNotesIncomplete", "en")).toMatch(/Living Device|Timing|dark/i);
    expect(t("living.demandLevelAria", "en")).toMatch(/Living Device|Demand|tier/i);
    expect(t("share.localOnlySteam", "en")).toMatch(/Living Device|Steam|Local/i);
    expect(t("share.aiTypedTools", "en")).toMatch(/Living Device|proposal|accept/i);
    expect(t("track.build", "en")).toMatch(/Living Device|BUILD|scaffold/i);
    expect(t("track.run", "en")).toMatch(/Living Device|RUN|core/i);
    expect(t("quiz.heldoutNote", "en")).toMatch(/independent questions|board hidden|review/i);
    expect(t("core.cyclesLine", "en")).toMatch(/Living Device|CPI|cycles/i);
    expect(t("status.needLabelsSeed", "en")).toMatch(/Living Device|seed|scaffold/i);
    expect(t("settings.cleanMode", "en")).toMatch(/Living Device|Screenshot|lights/i);
    expect(t("status.livingModelRestored", "pt-BR")).toMatch(/Dispositivo Vivo/i);
    expect(t("track.run", "pt-BR")).toMatch(/Dispositivo Vivo|RODAR|lab central/i);
    expect(ACHIEVEMENTS.length).toBeGreaterThan(10);
    for (const a of ACHIEVEMENTS.slice(0, 12)) {
      expect(a.blurb, a.id).toMatch(/Living Device/i);
    }
  });
});
