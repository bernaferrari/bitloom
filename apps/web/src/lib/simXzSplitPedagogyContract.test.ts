import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("sim stats split X vs Z (MIT multi-drive pedagogy)", () => {
  it("does not lump floating Z into the X counter", () => {
    expect(t("why.statXTip", "en")).toMatch(/contention|fight/i);
    expect(t("why.statZTip", "en")).toMatch(/high-impedance|undriven|Z/i);
    expect(t("why.xzSplitTip", "en")).toMatch(/X ≠ Z|X != Z|fight|silence/i);
    expect(t("why.statXTip", "pt-BR")).toMatch(/contenda|Dispositivo Vivo/i);
    expect(t("why.statZTip", "pt-BR")).toMatch(/impedância|impedancia|Dispositivo Vivo/i);
    expect(t("why.drivenHigh", "en")).toMatch(/Living Device/i);
    expect(t("why.statXTip", "en")).not.toBe(t("why.statZTip", "en"));
  });
});
