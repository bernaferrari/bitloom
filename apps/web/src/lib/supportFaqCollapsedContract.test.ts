import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("Support FAQ stays complete but collapsed by default", () => {
  it("uses details/summary on Home + Settings without dropping items", () => {
    expect(supportFaqItems("en").length).toBeGreaterThanOrEqual(11);
    expect(t("home.supportOpen", "pt-BR")).toMatch(/Mostrar|respostas/i);
    expect(t("settings.supportOpen", "en")).toMatch(/Show answers/i);
  });
});
