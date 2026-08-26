import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("CMOS teaching schematic self-serves Support FAQ", () => {
  it("deep-links hierarchy from network tip", () => {
    expect(t("cmos.networkSupport", "en")).toMatch(/Support FAQ|CMOS|Living Device/i);
    expect(t("cmos.networkSupport", "pt-BR")).toMatch(/FAQ de Suporte|CMOS|Dispositivo Vivo/i);
    expect(t("cmos.networkTip", "en")).toMatch(/Living Device|VDD|nMOS/i);
  });
});
