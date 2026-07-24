import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.couldNotFold",
  "status.createCircuitFirst",
  "status.breakpoint",
  "home.welcomeTipGoal",
  "home.welcomeTipBlurb",
  "home.delayedTip",
  "home.crashBody",
  "rail.freePlayTip",
  "rail.placeCounterFsm",
  "rail.placeTrafficFsm",
  "quiz.modeDelayedBlurb",
  "status.copyBluespecFsm",
  "status.componentCodeCopied",
  "rail.structuralPinStub",
] as const;

describe("home/rail/fold tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for first-hour, free-play, and hierarchy fold", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      expect(pt, key).toMatch(/^Lei:/);
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("home.welcomeTipGoal", "en")).toMatch(/place|wire|predict|test|Support FAQ/i);
    expect(t("home.delayedTip", "en")).toMatch(/MIT|Support FAQ|Living Device/i);
    expect(t("status.couldNotFold", "en")).toMatch(/Make Chip|slice/i);
    expect(t("rail.freePlayTip", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo|MIT/i);
  });
});
