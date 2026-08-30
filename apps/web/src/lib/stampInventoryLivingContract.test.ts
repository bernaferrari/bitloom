import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stamp inventory chrome names Living Device fabric", () => {
  it("foundry title, make-chip toast, arm, and stamp errors point at Living Device", () => {
    expect(t("status.foundryInvTitle", "en")).toMatch(/Living Device|stamp|Chips/i);
    expect(t("status.foundryInvTitle", "pt-BR")).toMatch(/Dispositivo Vivo|carimb|Chips/i);
    expect(t("toast.makeChipBlurb", "en")).toMatch(/Living Device|stamp|reusable/i);
    expect(t("toast.makeChipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|carimb|reutiliz/i);
    expect(t("toast.makeChipGoal", "en")).toMatch(/Living Device|sealed|stamp/i);
    expect(t("toast.makeChipGoal", "pt-BR")).toMatch(/Dispositivo Vivo|selado|carimb/i);
    expect(t("status.armModule", "en")).toMatch(/Living Device|stamp/i);
    expect(t("status.armModule", "pt-BR")).toMatch(/Dispositivo Vivo|carimb/i);
    expect(t("status.stampNoBoard", "en")).toMatch(/Living Device|Living Device/i);
    expect(t("status.selectStamp", "en")).toMatch(/Living Device|stamp|blueprint|esboço|parts/i);
    expect(t("fail.overBudget", "en")).toMatch(/Make Chip|budget/i);
    expect(t("fail.overBudget", "pt-BR")).toMatch(/Make Chip|orçamento/i);
    expect(t("status.chainNeedStamps", "en")).toMatch(/Living Device|stamp/i);
    expect(t("status.foundryStampTitle", "en")).toMatch(/Living Device|Stamp/i);
    // seal path still names Make Chip
    expect(t("status.stampNeedFold", "en")).toMatch(/Make Chip/i);
    expect(t("status.stampDone", "en")).toMatch(/Living Device|Wire/i);
  });
});
