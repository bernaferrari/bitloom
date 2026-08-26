import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("max Demand Dial points at Make Chip on Living Device", () => {
  it("exposes max-tier tip and attributes for Deck checklist", () => {
    expect(t("living.demandMaxHint", "en")).toMatch(/Make Chip|Computer|demand/i);
    expect(t("living.demandMaxMakeChip", "en")).toMatch(/Make Chip|stamp|Living Device/i);
    expect(t("living.demandMaxHint", "pt-BR")).toMatch(/Make Chip|Computador|demanda/i);
    expect(t("living.demandMaxMakeChip", "pt-BR")).toMatch(/Make Chip|Dispositivo Vivo|carimb/i);
  });
});
