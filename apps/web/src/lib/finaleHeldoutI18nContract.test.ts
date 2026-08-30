import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("finale/held-out/chrome pt-BR framing", () => {
  it("softens FINALE/held-out/chrome loanwords on stranger surfaces", () => {
    for (const key of [
      "status.staticFinaleSubmit",
      "status.staticFinaleQuest",
      "status.gate1BossStatic",
      "status.livingHalfCleared",
      "status.bossStaticNotes",
      "quiz.heldoutTitle",
      "quiz.heldoutNote",
      "quiz.delayedSpacing",
      "home.heldOutForm",
      "settings.studioTipBlurb",
      "settings.deckTipBlurb",
    ] as const) {
      const pt = t(key, "pt-BR");
      expect(pt, key).not.toMatch(/\bFINALE\b/);
      expect(pt, key).not.toMatch(/\bHELD-OUT\b/);
      expect(pt.toLowerCase(), key).not.toMatch(/\bheld-out\b/);
      expect(pt.toLowerCase(), key).not.toMatch(/\bchrome\b/);
      expect(t(key, "en").length, key).toBeGreaterThan(5);
    }
    expect(t("status.staticFinaleSubmit", "pt-BR")).toMatch(
      /Final estático|Finale estático|finale estático/i,
    );
    expect(t("quiz.heldoutTitle", "pt-BR")).toBe("Revisão independente");
    expect(t("settings.studioTipBlurb", "pt-BR")).toMatch(/interface|Limpo/i);
    expect(t("status.bossStaticNotes", "pt-BR")).toMatch(/Enviar/);
  });
});
