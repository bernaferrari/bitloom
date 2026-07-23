import { describe, expect, it } from "vitest";
import { clearFanfareLabel } from "./clearFanfare";
import { t } from "./i18n";

describe("cleared + stuck factory orientation", () => {
  it("clear tip invites optional Make Chip; stuck points at Support", () => {
    expect(t("dock.clearedTip", "en")).toMatch(/Make Chip|review|holds/i);
    expect(t("dock.clearedTip", "pt-BR")).toMatch(/Make Chip|revise|sustenta/i);
    expect(t("stuck.failNext", "en")).toMatch(/Support FAQ|seed|Quest/i);
    expect(t("stuck.failNext", "pt-BR")).toMatch(/Suporte|lab|Missão/i);
    expect(t("toast.bridgeHolds", "en")).toMatch(/Living Device|lamps|Bridge holds/i);
    expect(t("toast.bridgeHolds", "pt-BR")).toMatch(/Dispositivo Vivo|lâmpadas|Ponte/i);
    expect(clearFanfareLabel("clear", "en")).toMatch(/lamps|Bridge holds/i);
    expect(clearFanfareLabel("clear", "pt-BR")).toMatch(/lâmpadas|Ponte/i);
  });
});
