import { describe, expect, it } from "vitest";
import { t } from "./i18n";
import { stageCopy } from "./stageCopy";

describe("datapath coaches + foundations Living Device", () => {
  it("RV/datapath coaches wire on Living Device fabric; foundations PT names first light", () => {
    expect(t("coach.datapath1", "en")).toMatch(/Living Device|PC→IMEM|Core lab/i);
    expect(t("coach.datapath1", "pt-BR")).toMatch(/Dispositivo Vivo|PC→IMEM|Lab central/i);
    expect(t("coach.rv32iBuild", "en")).toMatch(/Living Device|Structure first/i);
    expect(t("coach.rv32iBuild", "pt-BR")).toMatch(/Dispositivo Vivo|Estrutura primeiro/i);
    expect(t("coach.aluWidth", "en")).toMatch(/stamp|bit/i);
    const f = stageCopy("foundations", "pt-BR", {
      title: "Foundations",
      blurb: "Gate-1 cert",
      narrative: "Cert",
    });
    expect(f.blurb).toMatch(/Dispositivo Vivo|primeira luz/i);
  });
});
