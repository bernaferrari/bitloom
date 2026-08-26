import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("folded module status i18n", () => {
  it("Make Chip seal status uses sealed-chip chrome", () => {
    expect(t("status.makeChipSealed", "en")).toMatch(/Make Chip|sealed/i);
    expect(t("status.makeChipSealed", "pt-BR")).not.toBe(t("status.makeChipSealed", "en"));
    expect(t("status.makeChipSealedPorts", "pt-BR")).toMatch(/Make Chip|selou|portas/i);
    expect(t("status.foldedPorts", "pt-BR")).toMatch(/Make Chip|selou|portas/i);
  });
});
