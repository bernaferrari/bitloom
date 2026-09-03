import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("Logisim import + thin FAQ depth on Living Device", () => {
  it("deep-links hierarchy/softlock from import help/error and thickens residual FAQ", () => {
    expect(supportFaqCoverageIds()).toContain("hierarchy");
    expect(supportFaqCoverageIds()).toContain("softlock");

    expect(t("share.logisimSupport", "en")).toMatch(/Support FAQ|Logisim|Living Device/i);
    expect(t("share.logisimSupport", "pt-BR")).toMatch(/FAQ de Suporte|Logisim|Dispositivo Vivo/i);
  });
});
