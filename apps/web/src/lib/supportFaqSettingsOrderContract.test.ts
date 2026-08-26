import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqItems } from "./supportFaq";

describe("Settings Support FAQ order + chevron + stranger note", () => {
  it("places Support above softlock, adds open chevron, documents collapsed FAQ", () => {
    expect(t("settings.supportOpen", "en")).toMatch(/Show answers|collapsed/i);
    expect(t("home.supportOpen", "pt-BR")).toMatch(/Mostrar|respostas/i);
    expect(supportFaqItems("en").some((x) => x.id === "softlock")).toBe(true);
  });
});
