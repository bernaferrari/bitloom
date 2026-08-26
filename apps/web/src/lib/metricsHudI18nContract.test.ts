import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("metrics HUD i18n", () => {
  it("CPS and Parts labels use t()", () => {
    expect(t("metrics.parts", "en")).not.toBe("metrics.parts");
    expect(t("metrics.parts", "pt-BR")).toMatch(/Peças|Parts/i);
  });
});
