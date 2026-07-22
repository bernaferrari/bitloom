import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("pred start + esc identity PT", () => {
  it("translates former EN=PT identity chrome", () => {
    expect(t("pred.q_1_at_start", "pt-BR")).toMatch(/início|inicio/i);
    expect(t("pred.q_1_at_start", "pt-BR")).not.toBe(t("pred.q_1_at_start", "en"));
    expect(t("cta.escStart", "pt-BR").toLowerCase()).toMatch(/esc/);
    expect(t("cta.escStart", "pt-BR")).toMatch(/iniciar|start/i);
    expect(t("cta.escStart", "pt-BR")).not.toBe("Esc / Start");
    expect(t("share.classSummary", "pt-BR")).toMatch(/classifica|categorias|classes/i);
    expect(t("share.classSummary", "pt-BR")).not.toBe(t("share.classSummary", "en"));
  });
});
