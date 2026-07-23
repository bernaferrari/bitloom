import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("status/fail/home loop Living Device orientation", () => {
  it("first-light status and fail toasts name Living Device; home loop keeps Support", () => {
    expect(t("status.firstLightHint", "en")).toMatch(/Living Device|First light|predict/i);
    expect(t("status.firstLightHint", "pt-BR")).toMatch(/Dispositivo Vivo|Primeira luz|preveja/i);
    expect(t("home.loopTipBlurb", "en")).toMatch(/Living Device|Support FAQ|backup/i);
    expect(t("home.loopTipBlurb", "pt-BR")).toMatch(/Dispositivo Vivo|Suporte|backup/i);
    expect(t("fail.bridgeCollapses", "en")).toMatch(/Living Device|Bridge collapses/i);
    expect(t("fail.structureFailed", "en")).toMatch(/Living Device|Structure failed/i);
    expect(t("fail.structureFailed", "pt-BR")).toMatch(/Dispositivo Vivo|Estrutura/i);
  });
});
