import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("welcome, place starter, timed path name board", () => {
  it("entry pitch and place/timed chrome point at board fabric", () => {
    expect(t("welcome.title", "en")).toMatch(/Build.+working circuit/i);
    expect(t("welcome.title", "pt-BR")).toMatch(/Monte.+circuito funcional/i);
    expect(t("welcome.body", "en")).toMatch(/board|Make Chip/i);
    expect(t("cta.placeStarter", "en")).toBe("Place starter circuit");
    expect(t("cta.placeStarter", "pt-BR")).toBe("Inserir circuito inicial");
    expect(t("dock.placeAria", "en")).toMatch(/board|Place/i);
    expect(t("dock.placeAria", "pt-BR")).toMatch(/placa|Colocar/i);
    expect(t("chrome.timedPath", "en")).toMatch(/Timed path|delay/i);
    expect(t("status.timedPathOn", "en")).toMatch(/board|delay/i);
    expect(t("status.timedPathOff", "en")).toMatch(/board|instant/i);
    expect(t("status.timedPathOn", "pt-BR")).toMatch(/Dispositivo Vivo|delayPs/i);
    expect(t("onboard.title", "en")).toMatch(/board|First hour/i);
  });
});
