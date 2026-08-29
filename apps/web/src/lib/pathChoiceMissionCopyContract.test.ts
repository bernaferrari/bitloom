import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("path choice + static finale instructional copy use Mission", () => {
  it("EN path/static status avoids bare Quest instructional phrasing", () => {
    for (const key of [
      "status.questArchCards",
      "status.questReviewSubmit",
      "cta.seeAllPaths",
      "status.pathChosen",
      "toast.pathChoiceBlurb",
      "status.staticFinaleQuest",
      "status.staticFinaleSubmit",
    ] as const) {
      const en = t(key, "en");
      expect(en, key).toMatch(/Living Device|Mission|STATIC|Path|Logic/i);
      expect(en, key).not.toMatch(
        /\bQuest →|\bQuest —|\bin Quest\b|\bfrom Quest\b|\bOpen Quest for\b|\bin Quest to\b/,
      );
    }
  });

  it("pt-BR keeps Missão + Dispositivo Vivo", () => {
    expect(t("cta.seeAllPaths", "pt-BR")).toMatch(/Missão|Dispositivo Vivo/i);
    expect(t("status.pathChosen", "pt-BR")).toMatch(/Missão|Dispositivo Vivo/i);
    expect(t("status.staticFinaleQuest", "pt-BR")).toMatch(/Missão|Dispositivo Vivo/i);
  });
});
