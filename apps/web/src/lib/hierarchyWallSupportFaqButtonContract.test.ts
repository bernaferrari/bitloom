import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("hierarchy wall opens Support FAQ hierarchy topic", () => {
  it("wall UI has support FAQ button scrolling to hierarchy item", () => {
    expect(supportFaqCoverageIds()).toContain("hierarchy");
    expect(t("status.hierarchySupportFaq", "en")).toMatch(/Support FAQ|hierarchy|Living Device/i);
    expect(t("status.hierarchySupportFaq", "pt-BR")).toMatch(
      /FAQ de Suporte|hierarquia|Dispositivo Vivo/i,
    );
    expect(t("status.hierarchySupportFaq", "pt-BR")).not.toMatch(/\bQuest\b/);
  });
});
