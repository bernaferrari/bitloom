import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "home.crashTip",
  "settings.privacyTip",
  "settings.softlockTipBlurb",
  "project.crashTip",
] as const;

describe("softlock tips avoid bare EN Reset in pt-BR", () => {
  it("uses reinício wording and keeps Auto localized", () => {
    for (const k of KEYS) {
      const pt = t(k, "pt-BR");
      expect(pt, k).not.toMatch(/\bReset\b/);
      expect(pt.toLowerCase(), k).toMatch(/rein[ií]cio|reiniciar|reinicie|trava/);
    }
    expect(t("status.focusAuto", "pt-BR")).toMatch(/Auto|Automático|Ajuste/i);
    expect(t("status.focusAuto", "en")).toMatch(/Auto/i);
  });
});
