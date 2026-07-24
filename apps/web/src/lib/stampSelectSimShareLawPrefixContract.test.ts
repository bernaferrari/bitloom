import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.armedModule",
  "status.stampNoBoard",
  "status.stampWidth",
  "status.lockedNotDeleted",
  "status.selectGhost",
  "status.selectLock",
  "status.simIdle",
  "status.simFrozenNote",
  "status.failingVectorRow",
  "status.mismatchedOuts",
  "status.oscillationDeltas",
  "toast.makeChipBlurb",
  "toast.stageClearedSpine",
  "empty.insideChip",
  "canvas.tipSelect",
  "share.editDefLive",
  "share.structuralPinView",
  "agent.draftReady",
  "status.foundryInvTitle",
] as const;

describe("stamp/select/sim/share tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for stamp arm, fail rows, and agent accept", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.armedModule", "en")).toMatch(/stamp|Esc/i);
    expect(t("agent.draftReady", "en")).toMatch(/semantic diff|accept/i);
    expect(t("toast.makeChipBlurb", "en")).toMatch(/seal once|stamp width/i);
    expect(t("status.simIdle", "pt-BR")).toMatch(/Executar|lâmpadas/i);
  });
});
