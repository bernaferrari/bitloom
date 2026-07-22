import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("offline/practice/history tips point at Support FAQ", () => {
  it("keeps local-first and repair language in EN + pt-BR", () => {
    for (const key of [
      "banner.offline",
      "settings.historyTip",
      "exam.tipPracticeBlurb",
      "quiz.modePracticeBlurb",
      "coach.boardEmpty",
    ] as const) {
      const en = t(key, "en");
      const pt = t(key, "pt-BR");
      expect(en).toMatch(/Support FAQ|softlock|backup|Home/i);
      expect(pt).toMatch(/Suporte|softlock|backup|Início/i);
      expect(pt).not.toBe(en);
    }
  });
});
