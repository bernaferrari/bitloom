import { describe, expect, it } from "vitest";
import { supportFaqItems, supportFaqCoverageIds, gate2TransferCatalog } from "./supportFaq";
import { t } from "./i18n";

describe("support FAQ + syllabus week label name Living Device", () => {
  it("every FAQ question and week label point at Living Device fabric", () => {
    expect(supportFaqCoverageIds().length).toBeGreaterThanOrEqual(10);
    for (const locale of ["en", "pt-BR"] as const) {
      for (const item of supportFaqItems(locale)) {
        const hay = `${item.q} ${item.a}`;
        if (locale === "en") expect(hay, item.id).toMatch(/Living Device|Make Chip/i);
        else expect(hay, item.id).toMatch(/Dispositivo Vivo|Make Chip/i);
      }
    }
    expect(t("syllabus.weekLabel", "en")).toMatch(/Living Device/i);
    expect(t("syllabus.weekLabel", "pt-BR")).toMatch(/Dispositivo Vivo/i);
  });
});
