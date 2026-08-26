import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("width wall meter self-serves Support FAQ factory + Write in Mission", () => {
  it("deep-links factory FAQ and drops Write in Quest calque", () => {
    expect(supportFaqCoverageIds()).toContain("factory");
    expect(t("status.wallMeterSupport", "en")).toMatch(
      /Support FAQ|Make Chip|Living Device|width/i,
    );
    expect(t("status.wallMeterSupport", "pt-BR")).toMatch(
      /FAQ de Suporte|Make Chip|Dispositivo Vivo|largura/i,
    );
    expect(t("cta.writeInQuest", "en")).toMatch(/Write in Mission|Living Device/i);
    expect(t("cta.writeInQuest", "en")).not.toMatch(/Write in Quest/i);
    expect(t("cta.writeInQuest", "pt-BR")).toMatch(/Missão|Dispositivo Vivo/i);
  });
});
