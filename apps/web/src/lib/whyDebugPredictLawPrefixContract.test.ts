import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "why.emptyTip",
  "why.blurb",
  "why.placeholder",
  "why.xzSplitTip",
  "why.fallbackSummary",
  "debug.tip",
  "debug.watchEmpty",
  "fail.bridgeCollapses",
  "mission.predLocked",
  "mission.predictBefore",
  "mission.predCommitVerify",
  "mission.predBeforeTest",
  "status.placeClockRegister",
  "toast.gateFallback",
  "empty.newBoardBody",
] as const;

describe("Why/debug/predict tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for causal Why and commit-then-verify", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("why.xzSplitTip", "en")).toMatch(/X ≠ Z|fight|silence/i);
    expect(t("mission.predCommitVerify", "en")).toMatch(/commit-then-verify|MIT/i);
    expect(t("mission.predictBefore", "pt-BR")).toMatch(/Prever|Testar|Missão|Dispositivo Vivo/i);
    expect(t("empty.newBoardBody", "en")).toMatch(/place|wire|predict|test/i);
  });
});
