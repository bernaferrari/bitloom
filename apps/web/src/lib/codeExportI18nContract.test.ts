import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("code panel export i18n", () => {
  it("full circuit export uses t()", () => {
    expect(t("status.fullCircuitExport", "pt-BR")).toMatch(/Exportar|circuito/i);
    expect(t("status.fullCircuitExport", "en")).toMatch(/export|circuit/i);
  });
});
