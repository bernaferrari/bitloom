import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("pred rise + status identity PT", () => {
  it("translates former EN=PT identity strings", () => {
    expect(t("pred.q_0_before_first_rise", "pt-BR")).toMatch(/antes|subida/i);
    expect(t("pred.q_0_before_first_rise", "pt-BR")).not.toBe(
      t("pred.q_0_before_first_rise", "en"),
    );
    expect(t("pred.q_1_before_first_rise", "pt-BR")).toMatch(/antes|subida/i);
    expect(t("status.diffVs", "pt-BR")).toMatch(/relação|Diff/i);
    expect(t("status.diffVs", "pt-BR")).not.toBe(t("status.diffVs", "en"));
    expect(t("status.logisimCirc", "pt-BR")).toMatch(/Circuito Logisim|Logisim/);
    expect(t("status.logisimCirc", "pt-BR")).not.toBe(t("status.logisimCirc", "en"));
  });
});
