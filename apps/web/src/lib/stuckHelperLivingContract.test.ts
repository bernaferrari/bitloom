import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("stuck helper Living Device debug path", () => {
  it("fail/predict stuck next steps name Living Device and keep Support rescue", () => {
    expect(t("stuck.failNext", "en")).toMatch(/Living Device|Why|Support FAQ|seed/i);
    expect(t("stuck.failNext", "pt-BR")).toMatch(/Dispositivo Vivo|Por quê|Suporte|lab/i);
    expect(t("stuck.predictNext", "en")).toMatch(/Living Device|predict|Quest|coach/i);
    expect(t("stuck.predictNext", "pt-BR")).toMatch(/Dispositivo Vivo|previsão|Missão|coach/i);
    expect(t("fail.rebuild", "en")).toMatch(/Living Device|Why/i);
  });
});
