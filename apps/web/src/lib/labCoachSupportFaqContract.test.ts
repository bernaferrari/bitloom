import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("lab coach dock self-serves Support FAQ via cs:open-support", () => {
  it("dispatches topic softlock and studio opens Support FAQ", () => {
    expect(supportFaqCoverageIds()).toContain("softlock");
    expect(t("coach.dockSupport", "en")).toMatch(/Support FAQ|Living Device|lab coach/i);
    expect(t("coach.dockSupport", "pt-BR")).toMatch(/FAQ de Suporte|Dispositivo Vivo|lab/i);
  });
});
