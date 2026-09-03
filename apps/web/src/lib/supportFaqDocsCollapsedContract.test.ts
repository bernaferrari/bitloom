import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("docs describe collapsed Support FAQ", () => {
  it("keeps the concise answer set collapsed by default", () => {
    expect(t("settings.supportOpen", "en")).toMatch(/Show answers|collapsed/i);
    expect(t("home.supportOpen", "pt-BR")).toMatch(/Mostrar|respostas/i);
    expect(supportFaqItems("en").length).toBeGreaterThan(0);
  });
});
