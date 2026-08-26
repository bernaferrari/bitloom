import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("selection/factory status i18n", () => {
  it("parts/wires and factory status resolve in both locales", () => {
    for (const key of [
      "status.partsWires",
      "status.partsWiresPlus",
      "status.crystallizedNamed",
      "status.factoryCpi",
      "status.factoryIsa",
    ] as const) {
      expect(t(key, "en")).not.toBe(key);
      expect(t(key, "pt-BR")).not.toBe(key);
    }
    expect(t("status.partsWires", "pt-BR")).toContain("peça(s)");
    expect(t("status.factoryCpi", "pt-BR")).toMatch(/Fábrica|fábrica/i);
  });
});
