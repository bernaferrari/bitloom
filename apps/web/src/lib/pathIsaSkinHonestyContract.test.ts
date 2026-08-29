import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("ISA skin + demand label honesty (not FOMO engine)", () => {
  it("path.isaSkinLine keeps Living Device honesty engine not demand engine", () => {
    expect(t("path.isaSkinLine", "en")).toMatch(/Living Device|ISA|reasoning/i);
    expect(t("path.isaSkinLine", "en").toLowerCase()).toMatch(/honesty/);
    expect(t("path.isaSkinLine", "en").toLowerCase()).not.toMatch(/demand engine/);
    expect(t("path.isaSkinLine", "pt-BR")).toMatch(/Dispositivo Vivo|ISA|raciocínio/i);
    expect(t("path.isaSkinLine", "pt-BR").toLowerCase()).toMatch(/honestidade/);
    expect(t("path.isaSkinLine", "pt-BR").toLowerCase()).not.toMatch(/motor de demanda/);
  });

  it("living.demandLabel is optional pressure", () => {
    expect(t("living.demandLabel", "en")).toMatch(/Living Device|optional|Demand dial/i);
    expect(t("living.demandLabel", "en").toLowerCase()).toMatch(/optional/);
    expect(t("living.demandLabel", "en").toLowerCase()).not.toMatch(/growth$/);
    expect(t("living.demandLabel", "pt-BR")).toMatch(/Dispositivo Vivo|opcional|demanda/i);
    expect(t("living.demandLabel", "pt-BR").toLowerCase()).not.toMatch(
      /crescimento do dispositivo vivo/,
    );
  });
});
