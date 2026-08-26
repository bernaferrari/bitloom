import { describe, expect, it } from "vitest";
import { heldOutQuiz1 } from "./quiz1Bank";
import { quizPromptCopy } from "./quizCopy";
import { t } from "./i18n";

describe("clear chime + quiz PT friction", () => {
  it("localizes clear chime as conclusão and keeps quiz PT free of common EN glue", () => {
    for (const key of ["settings.mute", "settings.muteChime", "settings.unmuteChime"] as const) {
      const pt = t(key, "pt-BR");
      expect(pt.toLowerCase(), key).toMatch(/conclusão/);
      expect(pt.toLowerCase(), key).not.toMatch(/\bclear\b/);
    }
    expect(t("settings.deckTipBlurb", "pt-BR").toLowerCase()).toMatch(/conclusão/);
    const withHits = heldOutQuiz1()
      .map((item) => quizPromptCopy(item, "pt-BR"))
      .filter((prompt) => /\bwith\b/.test(prompt));
    expect(withHits.length, withHits.slice(0, 3).join(" | ")).toBeLessThan(40);
  });
});
