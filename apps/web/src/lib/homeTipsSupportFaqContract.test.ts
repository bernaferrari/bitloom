import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("Home welcome/loop/crash/exam/delayed tips self-serve Support FAQ", () => {
  it("deep-links softlock mit crash exam pathChoice from home chrome", () => {
    for (const id of ["softlock", "mit", "crash", "exam", "pathChoice"] as const) {
      expect(supportFaqCoverageIds()).toContain(id);
    }

    expect(t("home.welcomeTipSupport", "en")).toMatch(/^Open first-hour help$/i);
    expect(t("home.loopTipSupport", "en")).toMatch(/^Open MIT loop help$/i);
    expect(t("home.crashTipSupport", "pt-BR")).toMatch(/^Abrir ajuda de recuperação$/i);
    expect(t("home.examTipSupport", "en")).toMatch(/Support FAQ|exam|board/i);
    expect(t("home.delayedTipSupport", "en")).toMatch(/Support FAQ|delayed|board/i);
    expect(t("home.pathDelayedTipSupport", "pt-BR")).toMatch(/FAQ de Suporte|path delayed|placa/i);
  });
});
