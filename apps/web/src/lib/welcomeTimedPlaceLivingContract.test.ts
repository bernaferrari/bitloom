import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("welcome, place starter, timed path name Living Device", () => {
  it("entry pitch and place/timed chrome point at Living Device fabric", () => {
    expect(t("welcome.title", "en")).toMatch(/Living Device|signals|Seal|demand/i);
    expect(t("welcome.title", "pt-BR")).toMatch(/Dispositivo Vivo|sinais|Sele|demanda/i);
    expect(t("welcome.body", "en")).toMatch(/Living Device|Make Chip/i);
    expect(t("cta.placeStarter", "en")).toBe("Place starter circuit");
    expect(t("cta.placeStarter", "pt-BR")).toBe("Inserir circuito inicial");
    expect(t("dock.placeAria", "en")).toMatch(/Living Device|Place/i);
    expect(t("dock.placeAria", "pt-BR")).toMatch(/Dispositivo Vivo|Colocar/i);
    expect(t("chrome.timedPath", "en")).toMatch(/Timed path|delay/i);
    expect(t("status.timedPathOn", "en")).toMatch(/Living Device|delay/i);
    expect(t("status.timedPathOff", "en")).toMatch(/Living Device|instant/i);
    expect(t("status.timedPathOn", "pt-BR")).toMatch(/Dispositivo Vivo|atraso/i);
    expect(t("onboard.title", "en")).toMatch(/Living Device|First hour/i);

  });
});
