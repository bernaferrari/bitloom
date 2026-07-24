import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "status.foundryInvHint",
  "status.stampNeedFold",
  "status.chainNeedStamps",
  "status.whySelect",
  "status.whyDriver",
  "toast.truthGreen",
  "home.how1",
  "home.how3",
  "home.lede",
  "home.loopTipBlurb",
  "home.loopFactory",
  "quiz.modePracticeBlurb",
  "quiz.modeExamBlurb",
  "quiz.supportTipGoal",
  "empty.designBody",
] as const;

describe("stamp/why/home/quiz tips lead with Law/Lei on Living Device", () => {
  it("EN Law: and PT Lei: for seal→stamp factory and mastery repair", () => {
    for (const key of KEYS) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en, key).toMatch(/^Law:/);
      if (key === "empty.designBody") {
        expect(pt, key).toMatch(/^Desenho /);
        expect(pt, key).toMatch(/Lei:/);
      } else {
        expect(pt, key).toMatch(/^Lei:/);
      }
      expect(en + pt, key).toMatch(/Living Device|Dispositivo Vivo/);
    }
    expect(t("status.stampNeedFold", "en")).toMatch(/Make Chip|stamp/i);
    expect(t("home.loopFactory", "en")).toMatch(/Make Chip|stamp/i);
    expect(t("quiz.modePracticeBlurb", "en")).toMatch(/repair|Living Device|MIT/i);
    expect(t("home.loopTipBlurb", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo/i);
  });
});
