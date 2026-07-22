import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("review/path loanword pt-BR framing", () => {
  it("avoids bare review killer English on free-play/endgame tips", () => {
    for (const key of [
      "studio.freePlayHint",
      "toast.spineComplete",
      "home.certSpineBlurb",
      "home.sharedSpine",
      "status.staticFinaleSubmit",
      "mission.blueprintPromptLabel",
    ] as const) {
      const pt = t(key, "pt-BR");
      expect(pt.toLowerCase(), key).not.toMatch(/\breview\b/);
      expect(t(key, "en").length, key).toBeGreaterThan(5);
    }
    expect(t("studio.freePlayHint", "pt-BR")).toMatch(/ritmo|eletivas|Suporte|avaliaç/i);
    expect(t("home.certSpineBlurb", "pt-BR")).toMatch(/caminho/i);
    expect(t("path.archHeader", "pt-BR")).toMatch(/[Cc]aminho/);
    expect(t("status.staticFinaleSubmit", "pt-BR")).toMatch(/revisão/i);
  });
});
