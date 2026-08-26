import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("canvas chrome i18n", () => {
  it("status and palette chrome use t()", () => {
    expect(t("canvas.paletteTitle", "en")).not.toBe("canvas.paletteTitle");
    expect(t("canvas.paletteTitle", "pt-BR")).toMatch(/Paleta/i);
    expect(t("status.simIdle", "pt-BR")).toMatch(/ociosa|Sim/i);
    expect(t("canvas.probesTitle", "pt-BR")).toMatch(/Sonda/i);
  });
});
