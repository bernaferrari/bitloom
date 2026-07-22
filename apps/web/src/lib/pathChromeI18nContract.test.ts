import { describe, expect, it } from "vitest";
import { t } from "./i18n";

const KEYS = [
  "path.section",
  "coach.domain.path",
  "rail.labPath",
  "home.pathDelayed",
  "quiz.modePathGoal",
  "toast.unlockedPath",
  "exam.certDonePath",
  "path.certDonePick",
  "home.certified",
  "toast.pathChoiceGoal",
  "home.supportBlurb",
] as const;

describe("path chrome i18n (pt-BR)", () => {
  it("uses caminho instead of bare Path on stranger-facing chrome", () => {
    for (const key of KEYS) {
      const pt = t(key, "pt-BR");
      // strip placeholders
      const bare = pt.replace(/\{path\}/g, "");
      expect(bare, key).not.toMatch(/\bPath\b/);
      expect(bare.toLowerCase(), key).not.toMatch(/\bpath\b/);
      expect(pt.toLowerCase(), key).toMatch(/caminho|cert|suporte|lab|trilha|escolha/);
      expect(t(key, "en").length, key).toBeGreaterThan(2);
    }
    expect(t("path.section", "pt-BR")).toMatch(/Caminho/);
    expect(t("rail.labPath", "pt-BR")).toMatch(/Caminho do lab/);
  });
});
