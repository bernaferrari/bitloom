import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { supportFaqCoverageIds } from "./supportFaq";

describe("primary-next dock self-serves Support FAQ progress topic", () => {
  it("deep-links progress FAQ beside Living Device next step", () => {
    expect(supportFaqCoverageIds()).toContain("progress");

    expect(t("dock.primaryNextSupport", "en")).toMatch(/Support FAQ|Living Device|next/i);
    expect(t("dock.primaryNextSupport", "pt-BR")).toMatch(
      /FAQ de Suporte|Dispositivo Vivo|próximo/i,
    );
  });
});
